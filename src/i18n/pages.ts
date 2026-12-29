// Copy of the Work, case-study, Consulting and Contact pages in both languages.
// The CV is in cv.ts, the home page in home.ts. Strings with "Html" in the name
// contain a link and are inserted as HTML.

export const workIndex = {
  en: {
    title: 'Work',
    description: "Case studies from Kyle Jung's work on enterprise AI systems and the AWS platforms they run on.",
    intro: 'Case studies from my work at Cliwant. Each one covers the problem, what I built and the result.',
  },
  ko: {
    title: '프로젝트',
    description: 'Kyle Jung이 수행한 엔터프라이즈 AI 시스템과 그 시스템이 돌아가는 AWS 플랫폼 프로젝트 사례.',
    intro: 'Cliwant에서 수행한 프로젝트 사례입니다. 사례마다 문제, 직접 만든 것, 결과를 다룹니다.',
  },
};

export const workEntry = {
  en: {
    breadcrumbWork: 'Work',
    breadcrumbCurrent: 'Case study',
    result: 'Result',
    role: 'Role',
    period: 'Period',
    stack: 'Stack',
    more: 'More case studies',
    previous: 'Previous',
    next: 'Next',
  },
  ko: {
    breadcrumbWork: '프로젝트',
    breadcrumbCurrent: '사례',
    result: '결과',
    role: '역할',
    period: '기간',
    stack: '기술 스택',
    more: '다른 프로젝트 사례',
    previous: '이전',
    next: '다음',
  },
};

export const consulting = {
  en: {
    title: 'Book a consultation',
    description: 'Book a consultation with Kyle Jung on AI systems, cloud platforms and DevOps.',
    intro:
      'I take consulting work on AI systems and the cloud platforms they run on. The first call is a 30-minute intro to see whether I can help.',
    mailSubject: 'Consultation request',
    emailButton: 'Book by email',
    linkedinButton: 'Message on LinkedIn',
    topicsHeading: 'What I can help with',
    topics: [
      {
        title: 'AI systems',
        text: 'LLM and RAG systems, AI agents and MCP tools, and deployments inside your own network, including air-gapped environments.',
      },
      {
        title: 'Cloud platforms',
        text: 'AWS architecture, Kubernetes on EKS, networking and access control, and cost reduction.',
      },
      {
        title: 'DevOps and data',
        text: 'CI/CD pipelines, workflow automation, database replication and reporting over large tables.',
      },
    ],
    stepsHeading: 'How it works',
    steps: [
      'Send a short note on what you are building and where you are stuck.',
      'I reply with a few times for a 30-minute intro call.',
      'After the call I send a short proposal: scope, timeline and how we would work together.',
    ],
    examplesHtml: 'Examples of past projects are on the <a class="link link-primary" href="/work/">Work</a> page.',
  },
  ko: {
    title: '컨설팅 문의',
    description: 'AI 시스템, 클라우드 플랫폼, DevOps 컨설팅을 Kyle Jung에게 문의할 수 있습니다.',
    intro:
      'AI 시스템과 그 시스템이 돌아가는 클라우드 플랫폼에 대한 컨설팅을 맡습니다. 첫 통화는 30분 소개 미팅으로, 도움이 될 수 있는지 확인하는 자리입니다.',
    mailSubject: '컨설팅 문의',
    emailButton: '이메일로 문의',
    linkedinButton: 'LinkedIn 메시지',
    topicsHeading: '도울 수 있는 분야',
    topics: [
      {
        title: 'AI 시스템',
        text: 'LLM·RAG 시스템, AI 에이전트와 MCP 도구, 그리고 폐쇄망 환경을 포함한 자체 네트워크 내부 배포.',
      },
      {
        title: '클라우드 플랫폼',
        text: 'AWS 아키텍처, EKS 기반 Kubernetes, 네트워킹과 접근 제어, 비용 절감.',
      },
      {
        title: 'DevOps·데이터',
        text: 'CI/CD 파이프라인, 워크플로 자동화, 데이터베이스 복제, 대용량 테이블 리포팅.',
      },
    ],
    stepsHeading: '진행 방식',
    steps: [
      '무엇을 만들고 있는지, 어디에서 막혔는지 간단히 적어 보내 주십시오.',
      '30분 소개 통화가 가능한 시간을 몇 가지 회신합니다.',
      '통화 후 범위, 일정, 협업 방식을 담은 간단한 제안서를 보냅니다.',
    ],
    examplesHtml: '지난 프로젝트 사례는 <a class="link link-primary" href="/ko/work/">프로젝트</a> 페이지에 있습니다.',
  },
};

export const contact = {
  en: {
    title: 'Contact',
    description: 'How to reach Kyle Jung.',
    intro: 'I take contract roles and project work, and I am open to relocation.',
    email: 'Email',
    linkedin: 'LinkedIn',
    profile: 'Profile',
    comingSoon: 'Contact details coming soon.',
  },
  ko: {
    title: '연락처',
    description: 'Kyle Jung에게 연락하는 방법.',
    intro: '계약직과 프로젝트 단위 업무를 맡으며, 해외 이주도 가능합니다.',
    email: '이메일',
    linkedin: 'LinkedIn',
    profile: '프로필',
    comingSoon: '연락처는 곧 공개합니다.',
  },
};
