---
title: MySQL에서 BigQuery로의 복제와 2초 이내 통계 조회
summary: 수억 건의 조달 데이터를 MySQL에서 BigQuery로 자동 복제하고, 1억 건 이상의 데이터에 대한 통계를 2초 안에 계산합니다.
role: Cliwant CTO
stack:
  - MySQL (RDS)
  - Datastream
  - BigQuery
  - OpenSearch
metric: "<2s"
metricLabel: 1억 건 이상 통계 조회
cover: /work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg
coverAlt: MySQL에서 BigQuery로의 복제와 API 뒤의 세 가지 읽기 경로를 보여 주는 다이어그램
area: Cloud
order: 5
draft: false
---

## 문제

Cliwant는 조달·예산·입찰 인텔리전스를 판매하므로, 제품은 대량의 조달 데이터에 의존합니다. 이 데이터는 RDS의 대규모 MySQL에 있고 수억 건에 달합니다.

사용자는 이 데이터 전반에 걸친 통계와 리포트가 필요하고, 분석이 거의 즉시 나온다고 느낄 만큼 빨라야 합니다.

### 원본 데이터베이스만으로 부족했던 이유

MySQL 데이터베이스는 원본 기록 시스템(system of record)입니다. 수집기와 ETL 작업이 여기에 쓰고, 제품은 개별 입찰, 결과, 계약을 여기서 읽습니다. 통계는 성격이 다른 읽기입니다. "이 회사는 어떤 회사들과 경쟁 입찰했고 누가 낙찰받았는가" 같은 질문은 그 회사가 등장하는 모든 개찰 레코드를 건드리고 그 테이블을 자기 자신과 조인합니다. 이는 테이블 전체에 대한 스캔과 집계이며, 레코드 조회를 처리하고 쓰기를 받는 데이터베이스에서 돌릴 작업이 아닙니다.

## 만든 것

**복제.** Datastream으로 수억 건의 조달 데이터를 MySQL에서 BigQuery로 자동 복제하는 구조를 만들었습니다. Datastream이 원본의 변경 사항을 읽어 BigQuery에 반영하므로, 웨어하우스 사본은 수동 내보내기 없이 원본을 따라갑니다.

**통계.** 복제된 데이터 위에 빠른 통계 기능을 만들었습니다.

**BI 분석 플랫폼.** 1억 건 이상의 조달 데이터에 대한 통계를 계산하고 사용자에게 분석과 리포트를 제공하는 BI 분석 플랫폼을 구축했습니다.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg"><img src="/work/mysql-to-bigquery-replication-and-fast-statistics/architecture.svg" alt="수집기와 ETL이 RDS의 MySQL에 씁니다. Datastream이 테이블을 BigQuery로 복제하고, BigQuery가 통계 쿼리를 처리합니다. OpenSearch는 전문 검색을, MySQL은 레코드 상세를 처리합니다. API가 이 셋을 조합해 제품에 제공합니다." width="960" height="460" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>복제와 세 가지 읽기 경로. 다이어그램을 열면 원본 크기로 볼 수 있습니다.</figcaption>
</figure>

### 세 개의 저장소, 세 가지 역할

API는 세 곳에서 읽고, 각각 잘하는 일을 맡깁니다.

- **OpenSearch**는 전문 검색을 처리하고, 일치하는 레코드 ID를 패싯 카운트와 함께 반환합니다.
- **MySQL**은 그 ID들의 전체 상세를 반환합니다.
- **BigQuery**는 분석 질문에 답합니다. 테이블 전체에 걸친 집계와 조인입니다.

역할을 분리해 두는 것이 설계의 대부분입니다. 검색은 웨어하우스 쿼리를 기다리지 않고, 통계는 쓰기를 받는 데이터베이스에서 돌지 않습니다.

### 통계 쿼리의 모습

경쟁사 분석이 좋은 예입니다. 한 회사에 대해 개찰 테이블을 입찰 키로 자기 자신과 조인해 같은 입찰에 참여한 다른 모든 회사를 찾고, 결과 테이블과 낙찰 테이블을 조인한 뒤, 경쟁사별로 얼마나 자주 만났는지, 누가 낙찰받았는지, 마지막으로 경쟁한 때가 언제인지를 셉니다. 날짜 범위와 입찰명 필터는 SQL 문자열에 넣어 조립하지 않고 쿼리 파라미터로 전달합니다.

계약 통계는 한 화면에 여러 집계가 필요합니다. 합계, 발주 기관별 순위, 공급업체별 순위입니다. 이들은 서로 독립된 쿼리이므로 API가 병렬로 실행하고 모두 돌아오면 응답을 조립합니다. 사용자가 기다리는 시간은 쿼리 시간의 합이 아니라 가장 느린 쿼리의 시간입니다.

복제 옆에는 배치 작업이 하나 있습니다. 계약 데이터는 ETL 단계가 스테이징 테이블에서 조립하는데, 이 작업은 해당 단계가 끝나면 결과물을 BigQuery에 직접 업로드합니다.

분석 계층은 없어도 되도록 만들었습니다. 어떤 환경에 웨어하우스 자격 증명이 없으면 API는 통계 기능 없이 시작하고 나머지 경로는 계속 동작합니다.

<figure>
  <img src="/work/mysql-to-bigquery-replication-and-fast-statistics/statistics-view.webp" alt="Cliwant 제품의 누적 막대 차트로, 12개월간의 월별 계약 금액과 낙찰 금액을 보여 줍니다." width="1124" height="564" loading="lazy" decoding="async" />
  <figcaption>Cliwant 제품의 통계 화면: 공공 조달 데이터로 만든 한 기관의 월별 계약 금액과 낙찰 금액. 제품 시연 녹화 영상에서 잘라 낸 화면입니다.</figcaption>
</figure>

## 결과

- 수억 건의 조달 데이터가 MySQL에서 BigQuery로 자동 복제됩니다.
- BI 플랫폼은 1억 건 이상의 데이터에 대한 통계를 2초 안에 계산하고, 사용자는 거의 즉시 분석과 리포트를 받습니다.

## 참고

원본은 RDS의 대규모 MySQL입니다. BigQuery에는 통계 기능의 기반이 되는 복제본이 있고, Datastream이 한쪽에서 다른 쪽으로 데이터를 나릅니다.

1억 건 이상, 2초 이내라는 수치는 조달 데이터에 대한 BI 플랫폼의 통계 쿼리를 가리킵니다.
