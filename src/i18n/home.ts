// Copy of the home page (src/components/pages/HomePage.astro) in both languages.
// Strings with "Html" in the name contain a link and are inserted as HTML.

export const home = {
  en: {
    description: undefined as string | undefined,
    heroName: "I'm Kyle Jung.",
    heroLine: 'I build AI systems and the cloud platforms they run on, with security designed in from the start.',
    availabilityLabel: 'Availability',
    // Shown as a compact strip under the headline.
    availability: [
      'Open to contract roles',
      'Open to relocation',
      'New Zealand citizen, full working rights in Australia and New Zealand',
    ],
    intro1:
      "I am CTO and co-founder of Cliwant, a Korean B2B2G SaaS company on AWS that helps businesses win public-sector work with procurement, budget and tender intelligence. There I have led enterprise AI projects from design through to delivery, including systems that run inside the client's own environment. I also run the AWS platform underneath it: Kubernetes, CI/CD, data pipelines and access control.",
    intro2Html:
      'Least-privilege access, private networking and audit logging go into the design from the first day. I am based in Seoul. More on the <a class="link link-primary" href="/cv/">CV</a> page.',
    seeWork: 'See the work',
    cv: 'CV',
    skillsHeading: 'Skills',
    // Skills by category, shown first on the page. Security comes last: it is a
    // supporting capability, not the lead.
    skills: [
      {
        name: 'AI',
        items: [
          'LLM and RAG systems',
          'Frontier and open-weight models',
          'AI agents and MCP tools',
          'LLM-assisted extraction and ETL',
          'Microsoft Foundry',
          'On-premise and air-gapped deployment',
          'AI guardrails',
        ],
      },
      {
        name: 'Cloud',
        items: [
          'AWS',
          'EKS, EC2, ECR, Lambda',
          'VPC and Client VPN',
          'S3, RDS, OpenSearch',
          'CloudFormation',
          'GCP (BigQuery, Datastream)',
          'Cost optimization',
        ],
      },
      {
        name: 'DevOps',
        items: [
          'Kubernetes',
          'Docker',
          'CI/CD (Jenkins, CodeBuild)',
          'Argo Workflows',
          'Temporal',
          'Datadog',
          'CloudWatch',
        ],
      },
      {
        name: 'Data and languages',
        items: ['Python', 'Node.js', 'SQL', 'Bash', 'MySQL', 'BigQuery', 'Elasticsearch'],
      },
      {
        name: 'Security',
        items: [
          'IAM and least privilege',
          'MFA and SAML SSO',
          'Secrets Manager',
          'CloudTrail and security logging',
          'Incident response',
        ],
      },
    ],
    // Labels of the headline figures, by case-study slug.
    figureLabels: {
      'air-gapped-contract-review': 'Review time per contract',
      'ai-tender-analysis-platform': 'Client bid revenue',
      'cutting-aws-run-rate-after-a-product-sunset': 'AWS run-rate cut',
      'mysql-to-bigquery-replication-and-fast-statistics': 'Statistics over 100M+ rows',
    } as Record<string, string>,
    galleryLabel: 'Photos from projects and talks',
    openPhoto: 'Open photo: ',
    gallery: [
      { label: 'On site with a client', alt: "Five people standing in the lobby of a client's office" },
      {
        label: 'Whiteboard session',
        alt: 'One person at a whiteboard covered in formulas, with two others listening',
      },
      {
        label: 'On stage',
        alt: 'Kyle Jung speaking on stage with a microphone in front of a projected slide',
      },
      { label: 'Working session', alt: 'Six people around a meeting table, talking and laughing' },
      {
        label: 'Client demo',
        alt: 'A presenter pointing at a platform on a monitor for two onlookers at a demo booth',
      },
    ],
    lightbox: {
      label: 'Photo viewer',
      close: 'Close',
      prev: 'Previous photo',
      next: 'Next photo',
      // Caption: "<label> (2 of 5)".
      countSeparator: ' of ',
    },
    sandboxHtml:
      'Side project: <a class="link link-primary" href="/agent-sandbox/">Agent Sandbox</a>, a safe place to try AI agents. Early access is open.',
    selectedWork: 'Selected work',
    latestWriting: 'Latest writing',
  },
  ko: {
    description:
      'Kyle Jung은 AI 시스템과 그 시스템이 돌아가는 클라우드 플랫폼을 만들고, 보안을 설계 단계부터 반영합니다. 프로젝트 사례, 이력, 글.' as
        | string
        | undefined,
    heroName: 'Kyle Jung입니다.',
    heroLine: 'AI 시스템과 그 시스템이 돌아가는 클라우드 플랫폼을 만듭니다. 보안은 설계 단계부터 반영합니다.',
    availabilityLabel: '근무 가능 조건',
    availability: ['계약직 가능', '해외 이주 가능', '뉴질랜드 시민권자, 호주·뉴질랜드 취업 제한 없음'],
    intro1:
      'Cliwant의 CTO이자 공동 창업자입니다. Cliwant는 AWS 기반의 한국 B2B2G SaaS 기업으로, 조달·예산·입찰 인텔리전스로 기업의 공공 사업 수주를 돕습니다. 이곳에서 엔터프라이즈 AI 프로젝트를 설계부터 납품까지 이끌었고, 그중에는 고객사 자체 환경 안에서 돌아가는 시스템도 있습니다. 그 아래의 AWS 플랫폼도 직접 운영합니다. Kubernetes, CI/CD, 데이터 파이프라인, 접근 제어가 여기에 포함됩니다.',
    intro2Html:
      '최소 권한 접근, 프라이빗 네트워킹, 감사 로깅은 첫날부터 설계에 넣습니다. 서울에 거주하고 있습니다. 자세한 내용은 <a class="link link-primary" href="/ko/cv/">이력</a> 페이지에 있습니다.',
    seeWork: '프로젝트 보기',
    cv: '이력',
    skillsHeading: '보유 기술',
    skills: [
      {
        name: 'AI',
        items: [
          'LLM·RAG 시스템',
          '프런티어·오픈 웨이트 모델',
          'AI 에이전트·MCP 도구',
          'LLM 기반 추출·ETL',
          'Microsoft Foundry',
          '온프레미스·폐쇄망 배포',
          'AI 가드레일',
        ],
      },
      {
        name: '클라우드',
        items: [
          'AWS',
          'EKS, EC2, ECR, Lambda',
          'VPC·Client VPN',
          'S3, RDS, OpenSearch',
          'CloudFormation',
          'GCP (BigQuery, Datastream)',
          '비용 최적화',
        ],
      },
      {
        name: 'DevOps',
        items: [
          'Kubernetes',
          'Docker',
          'CI/CD (Jenkins, CodeBuild)',
          'Argo Workflows',
          'Temporal',
          'Datadog',
          'CloudWatch',
        ],
      },
      {
        name: '데이터·언어',
        items: ['Python', 'Node.js', 'SQL', 'Bash', 'MySQL', 'BigQuery', 'Elasticsearch'],
      },
      {
        name: '보안',
        items: ['IAM·최소 권한', 'MFA·SAML SSO', 'Secrets Manager', 'CloudTrail·보안 로깅', '침해사고 대응'],
      },
    ],
    figureLabels: {
      'air-gapped-contract-review': '계약서 1건당 검토 시간',
      'ai-tender-analysis-platform': '고객사 입찰 매출',
      'cutting-aws-run-rate-after-a-product-sunset': 'AWS 운영비 절감',
      'mysql-to-bigquery-replication-and-fast-statistics': '1억 건 이상 통계 조회',
    } as Record<string, string>,
    galleryLabel: '프로젝트와 발표 현장 사진',
    openPhoto: '사진 열기: ',
    gallery: [
      { label: '고객사 현장', alt: '고객사 사옥 로비에 서 있는 다섯 사람' },
      { label: '화이트보드 세션', alt: '수식이 가득한 화이트보드 앞에 선 한 사람과 이야기를 듣는 두 사람' },
      { label: '발표', alt: '무대에서 슬라이드 화면을 배경으로 마이크를 들고 발표하는 Kyle Jung' },
      { label: '실무 회의', alt: '회의 테이블에 둘러앉아 웃으며 이야기하는 여섯 사람' },
      { label: '고객사 데모', alt: '데모 부스에서 모니터 속 플랫폼을 가리키는 발표자와 지켜보는 두 사람' },
    ],
    lightbox: {
      label: '사진 뷰어',
      close: '닫기',
      prev: '이전 사진',
      next: '다음 사진',
      // Caption: "<label> (2 / 5)".
      countSeparator: ' / ',
    },
    sandboxHtml:
      '사이드 프로젝트: <a class="link link-primary" href="/ko/agent-sandbox/">Agent Sandbox</a>. AI 에이전트를 안전하게 써 볼 수 있는 공간입니다. 얼리 액세스 신청을 받고 있습니다.',
    selectedWork: '주요 프로젝트',
    latestWriting: '최근 글',
  },
};
