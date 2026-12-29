// Copy of the CV page (src/components/pages/CvPage.astro) in both languages.
// Strings with "Html" in the name contain a link and are inserted as HTML.

interface Job {
  title: string;
  subtitle: string;
  text: string;
  bullets?: string[];
}

interface CvCopy {
  title: string;
  description: string;
  profileHeading: string;
  profileHtml: string[];
  workRightsHeading: string;
  workRights: string;
  takeOnHeading: string;
  takeOn: string[];
  experienceHeading: string;
  experience: Job[];
  educationHeading: string;
  education: { title: string; subtitle: string }[];
  communityHeading: string;
  community: { title: string; subtitle: string }[];
  skillsHeading: string;
  skills: string[];
}

export const cv: Record<'en' | 'ko', CvCopy> = {
  en: {
    title: 'CV',
    description: "Kyle Jung's CV: profile, experience, education, skills and work rights.",
    profileHeading: 'Profile',
    profileHtml: [
      'I have spent 11 years in software and cloud engineering. Since 2023 I have been CTO and co-founder of Cliwant, a Korean B2B2G SaaS company on AWS that helps businesses win public-sector work with procurement, budget and tender intelligence.',
      'I lead its AI engineering and the AWS platform it runs on, and I build security into both. The <a class="link link-primary" href="/work/">Work</a> page has the case studies.',
      'I grew up in New Zealand and live in Seoul.',
    ],
    workRightsHeading: 'Work rights',
    workRights: 'New Zealand citizen, full working rights in Australia and New Zealand.',
    takeOnHeading: 'What I take on',
    takeOn: ['Contract roles in Australia and New Zealand.', 'Remote contract engagements elsewhere.'],
    experienceHeading: 'Experience',
    experience: [
      {
        title: 'CTO & Co-Founder at Cliwant',
        subtitle: '2023 to present',
        text: 'Cliwant is a Korean B2B2G SaaS company on AWS that helps businesses win public-sector work with procurement, budget and tender intelligence. I have led its enterprise AI projects from design through to delivery, and I lead the AWS platform they run on, including its security.',
        bullets: [
          'Led development of an LLM and RAG system that reviews full contract packages for a global shipbuilder, deployed on-premise in an air-gapped network. Review time fell from about 20 hours to 2 per contract, with under 5% of clauses missed.',
          "Led development of an AI tender analysis platform for the Korean arm of a global life-sciences company, running in the client's corporate AWS environment. Client results: bid revenue up 45.5% and productivity up 32%. The project won first place in the client's internal AI project competition.",
          "Led a second project for the same client: an AI sales intelligence platform that turns market signals into next-best-action recommendations for three sales divisions, deployed on the client's on-premise servers.",
          'Redesigned privileged access to AWS: standing admin rights replaced with MFA-gated, time-limited role assumption, and service credentials reduced to least privilege based on actual usage.',
          'Moved VPN access to internal infrastructure to per-user SAML single sign-on with group-based authorization, in place of shared credentials.',
          'Built automated replication of hundreds of millions of procurement records from MySQL to BigQuery through Datastream, and a BI analytics platform that computes statistics over 100M+ rows in under 2 seconds.',
          'Lead AWS EKS platform operations with zero-downtime Kubernetes upgrades, containerized workloads, CI/CD to ECR and Kubernetes, and observability with Datadog.',
        ],
      },
      {
        title: 'Founder (Cohort 2) at Antler Korea',
        subtitle: '2023',
        text: 'Selected for the founder residency of Antler, a global early-stage venture capital firm. Worked through co-founder matching, customer discovery and problem validation, and developed an MVP and business case.',
      },
      {
        title: 'Product Manager at OMNIOUS.AI',
        subtitle: '2021 to 2022',
        text: 'OMNIOUS.AI is a fashion AI company whose visual recognition technology identifies fashion items in images for e-commerce businesses. Led a squad that improved the customer inbound process, setting the product vision and OKRs with development, design, marketing, sales and executive stakeholders.',
      },
      {
        title: 'Backend Engineer at OMNIOUS.AI',
        subtitle: '2019 to 2021',
        text: 'Managed AWS data-pipeline infrastructure (SQS, EC2, RDS, S3) and the Jenkins CI/CD pipeline, and helped create a no-downtime deployment model with Docker images in ECR released to Kubernetes. Developed REST APIs with Python and Flask on MySQL, MongoDB and Elasticsearch. Built an end-to-end data pipeline from image crawling through AI attribute extraction to a daily ETL producing statistics, rankings and reports.',
      },
      {
        title: 'Software Engineer (part-time) at Maple NZ',
        subtitle: '2019 to 2021',
        text: 'Created a serverless backend API for a walking-rewards mobile app using AWS Lambda (Python), Cognito authentication, S3 and MySQL, integrated with the Google Health API.',
      },
      {
        title: 'CEO & Co-Founder at CROSS ERA',
        subtitle: '2018 to 2019',
        text: 'Taught myself Unity and C# and developed 13 casual 2D and 3D mobile games, leading a team of engineers, designers and publishing managers through a prototype, validate, iterate and release workflow driven by engagement and retention data.',
      },
      {
        title: 'Analyst Programmer at Gentrack',
        subtitle: '2015 to 2017',
        text: "Main developer on a CRM upgrade for a New Zealand energy company, covering requirements analysis, B2B software integration and sprint planning. Managed releases and worked on site with the client's QA and project teams.",
      },
    ],
    educationHeading: 'Education',
    education: [
      {
        title: 'Bachelor of Engineering (Honours) in Software Engineering',
        subtitle: '2010 to 2014 at University of Auckland',
      },
    ],
    communityHeading: 'Community',
    community: [{ title: 'Organizer of Claudebloom', subtitle: 'A Claude and AI practitioner community in Korea' }],
    skillsHeading: 'Skills',
    skills: [
      'LLM and RAG systems',
      'On-premise and air-gapped deployment',
      'AWS (EKS, EC2, Lambda, VPC, S3, RDS)',
      'Kubernetes and Docker',
      'CI/CD (Jenkins, CodeBuild)',
      'MySQL, BigQuery, Datastream',
      'OpenSearch and Elasticsearch',
      'Python, Node.js, SQL, Bash',
      'Datadog',
      'AWS IAM, MFA, SAML SSO',
      'Privileged access and least privilege',
    ],
  },
  ko: {
    title: '이력',
    description: 'Kyle Jung의 이력: 프로필, 경력, 학력, 보유 기술, 취업 자격.',
    profileHeading: '프로필',
    profileHtml: [
      '소프트웨어와 클라우드 엔지니어링 분야에서 11년간 일했습니다. 2023년부터 Cliwant의 CTO이자 공동 창업자로 일하고 있습니다. Cliwant는 AWS 기반의 한국 B2B2G SaaS 기업으로, 조달·예산·입찰 인텔리전스로 기업의 공공 사업 수주를 돕습니다.',
      'Cliwant의 AI 엔지니어링과 그 기반이 되는 AWS 플랫폼을 이끌고 있으며, 두 영역 모두 보안을 기본으로 넣어 구축합니다. 프로젝트 사례는 <a class="link link-primary" href="/ko/work/">프로젝트</a> 페이지에 있습니다.',
      '뉴질랜드에서 자랐고 지금은 서울에 살고 있습니다.',
    ],
    workRightsHeading: '취업 자격',
    workRights: '뉴질랜드 시민권자로, 호주와 뉴질랜드에서 취업 제한이 없습니다.',
    takeOnHeading: '맡는 업무',
    takeOn: ['호주와 뉴질랜드 현지 계약직.', '그 외 지역은 원격 계약 업무.'],
    experienceHeading: '경력',
    experience: [
      {
        title: 'Cliwant CTO 겸 공동 창업자',
        subtitle: '2023년~현재',
        text: 'Cliwant는 AWS 기반의 한국 B2B2G SaaS 기업으로, 조달·예산·입찰 인텔리전스로 기업의 공공 사업 수주를 돕습니다. 엔터프라이즈 AI 프로젝트를 설계부터 납품까지 이끌었고, 그 프로젝트가 돌아가는 AWS 플랫폼을 보안까지 포함해 총괄하고 있습니다.',
        bullets: [
          '글로벌 조선사의 계약 패키지 전체를 검토하는 LLM·RAG 시스템 개발을 총괄했습니다. 폐쇄망에 온프레미스로 배포했습니다. 계약서 1건당 검토 시간이 약 20시간에서 2시간으로 줄었고, 조항 누락률은 5% 미만입니다.',
          '글로벌 생명과학 기업의 한국 법인을 위한 AI 입찰 분석 플랫폼 개발을 총괄했습니다. 고객사의 전사 AWS 환경에서 운영됩니다. 고객사 성과: 입찰 매출 45.5% 증가, 생산성 32% 향상. 이 프로젝트는 고객사 사내 AI 프로젝트 경진대회에서 1위를 했습니다.',
          '같은 고객사의 두 번째 프로젝트를 총괄했습니다. 시장 시그널을 세 개 영업 사업부를 위한 Next Best Action 추천으로 바꿔 주는 AI 세일즈 인텔리전스 플랫폼이며, 고객사 온프레미스 서버에 배포했습니다.',
          'AWS 특권 접근 체계를 다시 설계했습니다. 상시 관리자 권한을 MFA를 거쳐야 하고 시간이 제한된 역할 수임 방식으로 바꿨고, 서비스 자격 증명은 실제 사용 내역을 기준으로 최소 권한으로 줄였습니다.',
          '내부 인프라 VPN 접속을 공용 자격 증명 대신 사용자별 SAML SSO와 그룹 기반 인가로 전환했습니다.',
          'Datastream으로 수억 건의 조달 데이터를 MySQL에서 BigQuery로 자동 복제하는 구조를 만들었고, 1억 건 이상의 데이터에 대한 통계를 2초 안에 계산하는 BI 분석 플랫폼을 구축했습니다.',
          'AWS EKS 플랫폼 운영을 총괄하고 있습니다. 무중단 Kubernetes 업그레이드, 컨테이너 기반 워크로드, ECR과 Kubernetes로 이어지는 CI/CD, Datadog 기반 관측성을 포함합니다.',
        ],
      },
      {
        title: 'Antler Korea 파운더 (2기)',
        subtitle: '2023년',
        text: '글로벌 초기 단계 벤처캐피털 Antler의 파운더 레지던시에 선발됐습니다. 공동 창업자 매칭, 고객 발굴, 문제 검증 과정을 거쳤고 MVP와 사업 계획을 만들었습니다.',
      },
      {
        title: 'OMNIOUS.AI 프로덕트 매니저',
        subtitle: '2021년~2022년',
        text: 'OMNIOUS.AI는 패션 AI 기업으로, 이미지 속 패션 아이템을 식별하는 시각 인식 기술을 이커머스 기업에 제공합니다. 고객 인바운드 프로세스를 개선하는 스쿼드를 이끌었고, 개발·디자인·마케팅·영업·경영진 이해관계자와 함께 제품 비전과 OKR을 수립했습니다.',
      },
      {
        title: 'OMNIOUS.AI 백엔드 엔지니어',
        subtitle: '2019년~2021년',
        text: 'AWS 데이터 파이프라인 인프라(SQS, EC2, RDS, S3)와 Jenkins CI/CD 파이프라인을 관리했고, ECR의 Docker 이미지를 Kubernetes로 릴리스하는 무중단 배포 모델을 만드는 데 참여했습니다. Python과 Flask로 MySQL, MongoDB, Elasticsearch 기반 REST API를 개발했습니다. 이미지 크롤링부터 AI 속성 추출, 통계·랭킹·리포트를 만드는 일간 ETL까지 이어지는 엔드투엔드 데이터 파이프라인을 구축했습니다.',
      },
      {
        title: 'Maple NZ 소프트웨어 엔지니어 (파트타임)',
        subtitle: '2019년~2021년',
        text: '걷기 리워드 모바일 앱의 서버리스 백엔드 API를 만들었습니다. AWS Lambda(Python), Cognito 인증, S3, MySQL을 사용했고 Google Health API와 연동했습니다.',
      },
      {
        title: 'CROSS ERA CEO 겸 공동 창업자',
        subtitle: '2018년~2019년',
        text: 'Unity와 C#을 독학해 캐주얼 2D·3D 모바일 게임 13종을 개발했습니다. 엔지니어, 디자이너, 퍼블리싱 매니저로 구성된 팀을 이끌었고, 참여도와 리텐션 데이터를 기준으로 프로토타입, 검증, 반복, 출시로 이어지는 워크플로를 운영했습니다.',
      },
      {
        title: 'Gentrack 애널리스트 프로그래머',
        subtitle: '2015년~2017년',
        text: '뉴질랜드 에너지 기업의 CRM 업그레이드에서 메인 개발자로 일했습니다. 요구사항 분석, B2B 소프트웨어 연동, 스프린트 계획을 맡았습니다. 릴리스를 관리했고 고객사 QA 팀, 프로젝트 팀과 현장에서 함께 일했습니다.',
      },
    ],
    educationHeading: '학력',
    education: [
      {
        title: '소프트웨어공학 공학사 (Honours)',
        subtitle: '2010년~2014년, University of Auckland',
      },
    ],
    communityHeading: '커뮤니티',
    community: [{ title: 'Claudebloom 오거나이저', subtitle: '한국의 Claude·AI 실무자 커뮤니티' }],
    skillsHeading: '보유 기술',
    skills: [
      'LLM·RAG 시스템',
      '온프레미스·폐쇄망 배포',
      'AWS (EKS, EC2, Lambda, VPC, S3, RDS)',
      'Kubernetes·Docker',
      'CI/CD (Jenkins, CodeBuild)',
      'MySQL, BigQuery, Datastream',
      'OpenSearch·Elasticsearch',
      'Python, Node.js, SQL, Bash',
      'Datadog',
      'AWS IAM, MFA, SAML SSO',
      '특권 접근 관리·최소 권한',
    ],
  },
};
