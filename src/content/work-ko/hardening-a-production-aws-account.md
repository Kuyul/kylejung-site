---
title: "운영 AWS 계정 하드닝: 감사부터 조치까지"
summary: 운영 AWS 계정과 EKS 클러스터를 읽기 전용으로 감사한 뒤 4주간 조치했습니다. 관리 서버와 워커 노드를 인터넷에서 분리했고, 공용 관리자 키를 폐기해 MFA를 거치는 역할로 대체했으며, VPN 접속을 사용자별 SSO로 전환했습니다.
role: Cliwant CTO
period: 2026년 11월~12월
stack:
  - AWS IAM
  - EKS
  - GuardDuty
  - CloudTrail
  - Client VPN
  - Keycloak (SAML)
metric: "0"
metricLabel: 상시 관리자 권한을 가진 IAM 사용자
cover: /work/hardening-a-production-aws-account/network-exposure-before-after.svg
coverAlt: 관리 서버와 워커 노드가 퍼블릭 서브넷에서 VPN과 내부 로드 밸런서 뒤의 프라이빗 서브넷으로 옮겨지는 변경 전후 다이어그램
area: Cloud
order: 4
draft: false
---

## 문제

이 작업은 우선 플랫폼 작업이었다. 목표는 팀이 계속 운영해 나갈 수 있는 운영 계정이었고, 접근 권한과 노출 문제는 그 일부로 바로잡았다.

Cliwant는 메인 SaaS 제품, 보조 제품, 야간 데이터 파이프라인을 하나의 AWS 계정에서 운영한다. EKS 클러스터, RDS for MySQL, OpenSearch 도메인, S3, 그리고 EC2 서버 몇 대다. 이 계정은 3년 동안 커 왔다. 그런데 IAM 구성은 한 번도 감사한 적이 없었다.

2026년 11월 초, GuardDuty가 인터넷에 노출된 인스턴스에 대한 포트 프로브와 SSH 무차별 대입 시도를 보고하기 시작했다. 11월 6일에 나는 클러스터 노드를 모든 주소에 열어 둔 보안 그룹 규칙을 발견해 제거했다. 하나가 나왔으니 더 있을 수 있었다. 다른 것을 바꾸기 전에 기준선부터 확보하려고 같은 날 오후에 전체 감사를 했다.

## 감사

감사는 읽기 전용이었다. 계정에는 `describe`, `list`, `get` 호출, 클러스터에는 `kubectl get`, `describe`, `logs`, 그리고 외부에서 보내는 HTTP 요청만 썼다. 계정 수준과 클러스터 수준의 두 트랙으로 병행했고, 두 보고서를 우선순위가 매겨진 하나의 계획으로 합쳤다. 이 계획의 모든 조치에는 '무엇이 깨질 수 있는가' 열이 있고, 변경을 하기 전에 채웠다.

| 영역 | 점검 내용 |
|---|---|
| 네트워크 | 모든 주소를 허용하는 인그레스 규칙이 있고 실제 리소스에 연결된 보안 그룹 전부, 퍼블릭 IP, 로드 밸런서 리스너. NodePort 19개의 외부 도달 가능 여부 테스트 |
| IAM | 사용자 32명, 모든 액세스 키의 생성 후 경과 기간과 마지막 사용 시점, `AdministratorAccess`에 이르는 모든 경로, 역할, 인스턴스 프로파일, 비밀번호 정책, MFA |
| 탐지 | CloudTrail 트레일과 로그 버킷 설정, GuardDuty 탐지 결과, 소스 주소와 사용자 에이전트별 액세스 키 사용 내역 |
| EKS | API 엔드포인트 접근, 컨트롤 플레인 로깅, `aws-auth`와 액세스 엔트리, cluster-admin 주체, 노드 버전, 인스턴스 메타데이터 설정 |
| 클러스터 구성 | ConfigMap과 Secret에서 자격 증명 형태의 키 스캔 |
| DNS와 S3 | 계정이 소유하지 않은 주소를 가리키는 레코드, 버킷별 퍼블릭 액세스 설정 |

감사에서 현재 진행 중인 침해의 흔적은 나오지 않았다. 다만 감사는 그 한계도 밝혔다. CloudTrail과 GuardDuty는 불과 며칠 전에 활성화됐기 때문에, 그 이전 기간에 대해서는 아무것도 말할 수 없었다.

## 발견 사항

아래 표는 여기서 다루는 기간에 조치를 완료한 발견 사항이다.

| 심각도 | 발견 사항 | 조치 |
|---|---|---|
| 치명 | 3년 된, MFA 없는 장기 관리자 액세스 키 하나를 사람, 노트북, 클러스터 관리 서버가 함께 사용 | 사용처 추적, 사용처별 이전, 키 비활성화, 공용 사용자 제거 |
| 치명 | 모든 포트가 인터넷에 열려 있고 인스턴스 역할에 `AdministratorAccess`가 붙은 클러스터 관리 서버 | 프라이빗 서브넷에 재구축. 인스턴스 역할은 Systems Manager 전용으로 축소 |
| 치명 | 어떤 EC2 인스턴스든 수임할 수 있는, `AdministratorAccess`가 붙은 미사용 역할. 클러스터에서 여전히 `system:masters`에 매핑 | 역할 삭제, `aws-auth` 항목 제거 |
| 높음 | SSH와 Jenkins 포트가 모든 주소에 열려 있고 평문 HTTP로 서비스되는 빌드 서버 | 프라이빗 서브넷에, HTTPS를 쓰는 내부 로드 밸런서 뒤로 재구축 |
| 높음 | `AdministratorAccess`가 붙은 레거시 역할 3개 추가, 그중 2개는 사용된 적 없음. 삭제된 사용자가 여전히 클러스터 관리자로 매핑 | 역할 삭제, 매핑 제거 |
| 높음 | 모든 주소에 열려 있는 EKS API 엔드포인트 | 프라이빗 액세스 활성화, 퍼블릭 액세스는 허용 목록으로 제한 |
| 높음 | 오래된 머신 이미지와 Kubernetes 1.30 kubelet을 쓰는 워커 노드 | 모든 노드 그룹을 컨트롤 플레인 버전의 Amazon Linux 2023으로 교체 |
| 중간 | 워커 노드 8대 중 5대에 퍼블릭 IP | 모든 노드를 프라이빗 서브넷으로 |
| 중간 | 역할이 여전히 클러스터 관리자인, 중지된 점프 호스트 | 액세스 엔트리 삭제, 호스트 종료 |
| 작업 중 발견 | 공용 클라이언트 인증서 하나로 VPN 접속. CA 키가 분실되어 인증서를 폐기할 수 없음 | 사용자별 SAML 로그인. 기존 엔드포인트 삭제 |

## 조치

### 관리 서버를 인터넷에서 분리

**문제.** 빌드 서버(Jenkins)와 클러스터 관리 서버(Rancher)가 퍼블릭 주소를 가진 채 퍼블릭 서브넷에 있었다. GuardDuty는 두 서버 모두에 대한 SSH 무차별 대입 시도를 보고했다. 7일 동안 빌드 서버의 로드 밸런서는 22,700건의 요청에 4xx로, 249건에 2xx로 응답했다. 트래픽의 거의 전부가 스캐너였다.

**제약.** 두 서버 모두 계속 동작해야 했다. 그래서 인바운드 의존성부터 확인했다.

- 빌드 서버: 소스 호스트에서 웹훅이 들어오는가? 작업 구성을 보면 아니었다. 멀티브랜치 프로젝트 21개 중 20개가 주기적 스캔을 썼고, 기록된 빌드 1,946건 중 1,878건은 브랜치 인덱싱에서, 68건은 수동으로 시작됐으며 웹훅에서 온 것은 없었다. 필요한 것은 아웃바운드 접근뿐이었고, 이는 NAT 게이트웨이가 제공한다.
- 관리 서버: 클러스터 에이전트가 EKS에서 WebSocket으로 밖을 향해 연결한다. 안으로 들어오는 연결은 없다. 이전 후에도 이 서버에 닿아야 하는 것은 에이전트와 엔지니어 둘이었다.
- TLS: 관리 서버는 호스트에서 자체 인증서를 갱신하고 있었다. 로드 밸런서 뒤에서는 관리형 인증서를 쓰게 되고, 에이전트가 사설 CA를 고정(pin)하지 않도록 `--no-cacerts` 플래그는 유지해야 했다.

**변경.** 각 서버의 이미지를 뜬 뒤, 클러스터 VPC의 프라이빗 서브넷에 퍼블릭 IP도 SSH도 없이 다시 띄웠다. 셸 접근은 Systems Manager Session Manager로만 가능하고 IMDSv2가 필수다. 내부 로드 밸런서 하나가 호스트 이름으로 두 서버를 HTTPS로 서비스하고 HTTP는 리다이렉트한다. 로드 밸런서는 VPC와 VPN 클라이언트 대역에서 오는 연결만 받는다. 인스턴스는 로드 밸런서에서 오는 연결만 받는다. 그런 다음 DNS를 내부 로드 밸런서로 돌렸다. 기존 인스턴스는 중지한 채 7일의 롤백 기간 동안 보관한 뒤 종료했다.

**검증.** DNS 변경 전에 클러스터 안의 임시 파드가 `curl --resolve`로 로드 밸런서 노드 각각을 거쳐 두 사이트를 요청하고 상태와 인증서를 확인했다. 변경 후에는 에이전트 로그에 재연결이 찍혔고, 타깃은 정상이었으며, 기존 호스트에는 더 이상 연결이 들어오지 않았다. 관리 서버 전환은 DNS 변경부터 기존 호스트 중지까지 4분이 걸렸다. 새 빌드 서버는 자체 전환 시점까지 중지 상태로 두었다. 두 대가 동시에 살아 있으면 같은 커밋을 두 번 빌드했을 것이기 때문이다.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/network-exposure-before-after.svg"><img src="/work/hardening-a-production-aws-account/network-exposure-before-after.svg" alt="변경 전후: 관리 서버와 워커 노드가 퍼블릭 서브넷에서 프라이빗 서브넷으로 옮겨지고, VPN과 내부 로드 밸런서를 거쳐 접근합니다" width="960" height="760" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>변경 전후의 네트워크 노출. 고객용 로드 밸런서만 퍼블릭으로 남습니다.</figcaption>
</figure>

### 워커 노드와 클러스터 엔드포인트

**문제.** 노드 8대 중 5대에 퍼블릭 IP가 있었고, Kubernetes API 엔드포인트는 모든 주소에 응답했다.

**제약.** 영역에 묶인 EBS 볼륨을 쓰는 파드는 같은 영역에 떠야 했다. API에는 PodDisruptionBudget이 있다. S3 버킷 정책 2개가 기존 노드 주소를 허용하고 있었다.

**변경.** 프라이빗 서브넷에만 새 관리형 노드 그룹을 만들고, 기존 노드를 영역별로 cordon하고 드레인한 뒤 기존 그룹을 삭제했다. 버킷 정책은 NAT 게이트웨이 주소만 허용하도록 줄였다. 11월 18일에 프라이빗 엔드포인트 액세스를 켜고 퍼블릭 액세스를 짧은 허용 목록으로 줄였다. 클러스터 보안 그룹은 VPN 클라이언트 대역을 443 포트로 받는다.

**검증.** 외부 IP를 가진 노드는 없다. 드레인 중 API 프로브에서 오류는 없었다. `kubectl`은 VPN을 통해 프라이빗 엔드포인트로 동작한다.

### 특권 접근

**문제.** 공용 관리자 키를 그냥 폐기하면 되지 않냐는 질문도 있을 것 같다. 하지만 이 키는 그 키를 쓰는 곳을 모두 파악하기 전에는 폐기할 수 없었다.

**추적.** 먼저 클러스터를 스캔했다. ConfigMap 127개, Secret 51개, 파드 863개, 워크로드 객체 2,060개, 그리고 워크플로 템플릿이다. 나온 것은 없었다. 그다음 7일치 CloudTrail을 소스 주소와 사용자 에이전트로 묶었다. 사용처는 세 곳으로 좁혀졌다. 관리 서버, Mac 한 대의 기본 CLI 프로파일, Windows 워크스테이션 한 대, 그리고 여기서 발급된 `kubectl` 토큰이다.

**변경.** 관리 서버에는 범위를 좁힌 자체 키를 주었고, CloudTrail로 전환을 확인했다. 인스턴스 역할은 `AdministratorAccess`에서 Systems Manager 전용으로 바꿨다. Mac은 개인 IAM 사용자로 옮겼다. 그런 다음 공용 키를 비활성으로 설정하고 24시간의 롤백 기간을 둔 뒤 공용 사용자를 제거했다. `AdministratorAccess`가 붙은 레거시 역할 4개는 17개 리전의 연결된 인스턴스 프로파일, CloudFormation 소유 여부, EKS 액세스 엔트리를 확인한 뒤 삭제했다.

이를 대체하는 모델은 다음과 같이 구현했다.

- 사람용 IAM 사용자에는 관리자 정책도 PowerUser 정책도 없다. 그룹 하나가 구성원에게 역할에 대한 `sts:AssumeRole` 호출과 본인의 비밀번호, 키, MFA 디바이스 관리만 허용한다.
- 작업용 역할에는 `PowerUserAccess`와 커스텀 정책 하나가 붙는다. 커스텀 정책은 `iam:PassedToService`가 EC2, EKS, Lambda, CloudFormation일 때만 `iam:PassRole`을 허용하고, IAM 읽기와 시뮬레이션을 허용한다. 신뢰 정책은 개별 사용자를 명시하고 `aws:MultiFactorAuthPresent = true`를 요구한다. 세션은 최대 12시간이다. EKS 액세스 엔트리가 이 역할을 클러스터 관리자에 매핑하므로 `kubectl`도 같은 경로를 따른다.
- IAM 변경은 별도의 IAM 관리자 역할을 거친다. `IAMFullAccess`만 있고, MFA가 필수이며, 세션은 1시간이고, 자체 CLI 프로파일을 쓴다. 이 역할은 EKS, EC2, S3를 건드릴 수 없다. 통제 수단은 정책이 아니라 MFA 프롬프트와 1시간이라는 제한이다.
- 감사용 읽기 전용 역할이 있다.

노트북에서는 기본 CLI 프로파일이 `mfa_serial`이 설정된 상태로 개인 키에서 작업용 역할을 수임한다. 첫 호출에서 코드를 묻고 세션은 캐시된다.

**검증.** 작업용 역할에서 `iam create-user`는 AccessDenied를 반환하고 `kubectl get nodes`는 동작한다. 개인 키만으로는 `s3 ls`에서 AccessDenied가 난다. 12월 2일에 엔지니어 한 명을 추가할 때 `simulate-principal-policy`로 MFA 컨텍스트가 있으면 역할이 허용되고 없으면 거부되는 것을 확인했다.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/privileged-access-flow.svg"><img src="/work/hardening-a-production-aws-account/privileged-access-flow.svg" alt="흐름: 상시 권한이 없는 엔지니어가 MFA를 제시하고 STS로 역할을 수임해 시간이 제한된 작업용 역할을 받습니다. IAM 변경은 별도의 역할을 씁니다. 공용 관리자 키는 폐기됩니다" width="960" height="616" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>재설계 이후의 특권 접근.</figcaption>
</figure>

### 서비스 자격 증명의 최소 권한

**문제.** 서비스 키 하나가 S3와 SQS 전체 권한을 갖고 있었고 워크로드 구성 28곳에서 참조되고 있었다.

**방법.** 사용 내역은 세 가지 출처로 확인했다. 서비스별 코드, IAM Access Advisor, 9일치 CloudTrail S3 데이터 이벤트다. 이 키는 버킷 3개에서 S3 액션 4개를 썼고, 큐에는 14일 동안 메시지가 없었다. 버킷 21개와 큐 4개에 대해 와일드카드 리소스가 없는 범위 한정 정책을 작성하고, Access Analyzer `validate-policy`와 정책 시뮬레이터의 허용·거부 케이스로 확인했다. 이 정책을 넓은 정책 옆에 나란히 연결했다. 이렇게 해도 실제 효과는 달라지지 않는다. 그리고 일주일 동안 모든 버킷의 읽기를 기록하도록 트레일을 넓혔다. 집계 스크립트가 한정된 범위를 벗어난 호출을 나열한다. 넓은 정책은 그 목록이 비어 있는 것을 확인한 뒤에만 분리하며, S3를 먼저, SQS는 하루 뒤에 한다. 롤백은 다시 연결하는 것이다.

이 기간에 완료한 것: 사용 내역 인벤토리, 검증된 정책, 나란히 연결하기, 관찰용 로깅.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/service-credential-scoping.svg"><img src="/work/hardening-a-production-aws-account/service-credential-scoping.svg" alt="네 단계의 반복 흐름: 사용 내역 관찰, 범위 한정 정책 작성과 테스트, 넓은 정책 옆에 연결하고 일주일간 로깅, 넓은 정책 분리" width="960" height="470" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>권한 범위를 좁히는 반복 흐름. 넓은 정책은 로그로 필요 없다는 것이 확인될 때까지 남겨 둡니다.</figcaption>
</figure>

### VPN: 공용 인증서에서 사용자별 로그인으로

**문제.** 모두가 같은 클라이언트 인증서로 접속했기 때문에 VPN은 사람을 구분할 수도, 한 사람만 뺄 수도 없었다.

**결정 과정.** AWS Client VPN은 인증서, Active Directory, SAML을 지원한다. SAML 방안 두 가지가 먼저 제외됐다. 회사의 기존 워크스페이스 ID 공급자는 AWS VPN 클라이언트가 요구하는 비HTTPS 루프백 콜백을 거부하고, 이 검사는 서버 측에서 강제된다. IAM Identity Center도 쓸 수 없었다. 계정이 빌링 파트너의 AWS 조직에 속해 있어서 계정 수준 인스턴스만 쓸 수 있는데, 이 유형은 커스텀 SAML 애플리케이션을 호스팅할 수 없다. 관리형 Active Directory는 사용자 7명을 위해 고정 월 비용을 추가했을 것이다. 그래서 기존 클러스터에 Keycloak을 자체 호스팅하기로 했다.

**변경.** Keycloak은 암호화된 볼륨의 PostgreSQL과 함께 Deployment로 돌아가고, 기존 퍼블릭 로드 밸런서 뒤에 있다. 관리 콘솔은 소스 주소로 제한된다. 자가 가입은 꺼져 있고 무차별 대입 방지는 켜져 있다. 새 Client VPN 엔드포인트가 IAM SAML 공급자를 통해 Keycloak을 사용한다. 인가 규칙은 그룹 하나만 허용하고, 터널은 분할되어 VPC 대역만 라우팅하며, 세션은 12시간 뒤 종료되고 연결은 로그로 남는다. 개인 계정 7개가 공용 프로파일을 대체했다. 기존 엔드포인트를 삭제했고, 이것으로 공용 인증서가 무효화됐다. 새 CA를 만들고 그 키는 Secrets Manager에 보관했다.

**검증.** 로그인은 OpenVPN 관리 인터페이스를 조작해 SAML 교환을 처리하는 헤드리스 하네스로 엔드투엔드 테스트를 했고, 이어서 실제 로그인으로 테스트했다.

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/vpn-sign-in-flow.svg"><img src="/work/hardening-a-production-aws-account/vpn-sign-in-flow.svg" alt="순서도: VPN 클라이언트가 브라우저를 열고, 엔지니어가 ID 공급자에 로그인하고, 서명된 SAML 어설션이 루프백 주소를 거쳐 클라이언트로 돌아오고, VPN 엔드포인트가 이를 검증하고 그룹 규칙을 적용한 뒤 터널을 엽니다" width="960" height="640" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>ID 공급자를 거치는 VPN 로그인.</figcaption>
</figure>

### 서드파티 접근 검토

12월 3일, 계정에 접근 권한이 있는 공급업체 한 곳이 자사 측 침해 사실을 알려 왔다. 당일에 그 공급업체가 계정에 들어오는 경로를 검토했고, 두 번째 통지를 받은 뒤 다시 검토했다. 경로는 교차 계정 역할 하나다. 읽기 전용이고, S3 객체 읽기, DynamoDB 데이터, ECR 풀에 명시적 거부가 걸려 있으며, 세션은 1시간이다. 이 공급업체에 액세스 키가 발급된 적은 없었다. 사고 기간에 해당하는 17개 리전의 CloudTrail 이벤트 약 40만 건을 확인했다. 그 기간에 공급업체 역할이 수임된 적은 없었고, 기간 내의 모든 키 생성, 함수 변경, 시크릿 읽기는 MFA 세션을 쓰는 신원이 확인된 엔지니어의 것이었다.

### 로깅과 보존

계정에는 로그 파일 검증이 켜진 멀티 리전 CloudTrail 트레일이 하나 있다. 버킷은 프라이빗이고, 버전 관리가 켜져 있고, TLS 전용이며, 로그를 30일 뒤 Infrequent Access로 옮기고 400일간 보관한다. 종료된 스택에 속해 있던 추가 트레일 2개는 제거했다. 보존 기간은 11월 27일에 검토했고 400일로 유지했다.

## 문제와 해결

- **애플리케이션 설정에 남은 죽은 노드 주소.** 노드 그룹 하나를 교체한 뒤 API p90 지연 시간이 15시간 동안 약 12초로 올랐다. ConfigMap 17개가 로그 포워더 주소로 더는 존재하지 않는 노드의 프라이빗 IP를 가리키고 있었고, 로거가 요청마다 블로킹됐다. 해결은 안정적인 DNS 이름을 가진 ClusterIP Service와 재시작이었다. 그 뒤로 지키는 규칙: 노드를 교체하기 전에 클러스터 설정에서 노드 주소를 검색한다.
- **도구가 공용 노드 역할의 정책을 떼어 냄.** `eksctl`로 오래된 노드 그룹을 삭제하자 CloudFormation이 다른 노드 그룹 2개가 함께 쓰던 역할의 관리형 정책을 분리했다. 정책을 다시 연결할 때까지 약 5분간 이미지 풀이 실패했다. 이제 공용 역할을 소유한 스택은 역할을 유지하는 조건으로만 제거한다.
- **SAML 응답 거부.** 첫 VPN 로그인이 "credentials received were incorrect"로 실패했다. Keycloak의 기본 `role_list` 클라이언트 스코프가 AWS가 받아들이지 않는 역할 속성을 여러 개 추가하고 있었다. 이 스코프를 제거해 해결했다. AWS는 `WantAuthnRequestsSigned`를 false로 설정하기 전까지 ID 공급자 메타데이터도 거부했다.
- **당사자를 놀라게 한 권한 변경.** 한 사용자에게서 관리자 정책을 제거하자 그 사용자의 콘솔이 거의 텅 비었고, 정책은 수동으로 다시 붙었다. 롤아웃은 두 단계로 다시 진행했다. 먼저 역할, 신뢰 관계, 그룹을 추가하고, 각자가 역할 경로를 확인한 뒤에만 사용자 정책을 제거했다.
- **허용 목록 때문에 잠김.** 클러스터 엔드포인트 허용 목록에는 노트북 주소 하나만 있었다. 그 주소가 바뀌자 `kubectl`이 멈췄다. 기본 경로를 VPN과 프라이빗 엔드포인트로 바꿨다.
- **드레인 중 ID 공급자의 순간 장애.** Keycloak 파드를 축출하자 로그인 페이지에 약 30초간 오류가 났다. 이제는 cordon과 surge 롤아웃으로 옮기고 `preStop` 지연을 둔다.

## 결과

| | 이전 | 이후 |
|---|---|---|
| 인터넷에서 접근 가능한 관리 서버 | 2 | 0 |
| 퍼블릭 IP가 있는 워커 노드 | 8대 중 5대 | 0 |
| Kubernetes API 엔드포인트 | 모든 주소 | 프라이빗, 그리고 짧은 허용 목록 |
| 상시 관리자 권한을 가진 IAM 사용자 | 5 | 0 |
| `AdministratorAccess`가 붙은 레거시 역할 | 4 | 삭제 |
| 관리자 권한 | 장기 키, MFA 없음 | MFA를 거치는 역할, 12시간 제한. IAM 변경은 별도의 1시간짜리 역할 |
| VPN 신원 | 공용 인증서 1개 | 개인 계정 7개, 그룹 1개, 연결 로그 |
| 관리 서버 셸 접근 | 모든 주소에서 SSH | Session Manager 전용 |

## 의도적으로 열어 둔 것

- 고객용 로드 밸런서. ID 공급자의 로그인 페이지도 이 로드 밸런서가 서비스한다. VPN 로그인은 VPN이 연결되기 전에 접근할 수 있어야 한다.
- NAT 게이트웨이 하나를 거치는 아웃바운드 트래픽.
- 공급업체의 읽기 전용 역할. 빌링과 서포트 계약상 필요하다.
- VPN 경로의 대비책인, 제한된 클러스터 퍼블릭 엔드포인트.
- 빌드 서버와 관리 서버 자체. 여전히 필요하고, 이제는 프라이빗이다.

## 일정

<figure class="diagram">
  <div class="diagram__scroll">
    <a href="/work/hardening-a-production-aws-account/timeline.svg"><img src="/work/hardening-a-production-aws-account/timeline.svg" alt="2026년 11월 6일부터 12월 4일까지의 타임라인: 감사, 키 추적, 프라이빗 이전과 VPN 로그인, MFA 역할, 클러스터 엔드포인트 제한, 온보딩, 서드파티 접근 검토" width="960" height="628" loading="lazy" decoding="async" /></a>
  </div>
  <figcaption>2026년 11월 6일부터 12월 4일까지의 작업.</figcaption>
</figure>
