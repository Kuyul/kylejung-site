// Copy for the Agent Sandbox landing page (/agent-sandbox/ and /ko/agent-sandbox/).
// `en` and `ko` hold identical keys; the page structure lives in
// src/components/AgentSandboxPage.astro.

export type Lang = 'en' | 'ko';

export interface AgentSandboxCopy {
  meta: { title: string; description: string };
  switchLang: { label: string; href: string; lang: Lang };
  hero: { label: string; title: string; lede: string; primary: string; secondary: string };
  diagram: {
    alt: string;
    yours: string[];
    sandbox: string;
    agent: string;
    tools: string;
    controls: string[];
  };
  risk: { label: string; title: string; items: { title: string; text: string }[]; closing: string };
  controls: { label: string; title: string; items: { icon: string; title: string; text: string }[] };
  steps: { label: string; title: string; items: { title: string; text: string }[]; note: string };
  fit: {
    title: string;
    goodTitle: string;
    good: string[];
    notTitle: string;
    not: string[];
    // Closing line of the section; `link` is the linked part and goes to /contact/.
    contact: { before: string; link: string; after: string };
  };
  builder: { title: string; text: string[]; link: string };
  faq: { title: string; items: { q: string; a: string }[] };
  join: {
    title: string;
    text: string;
    optional: string;
    email: string;
    useCase: string;
    worry: string;
    worryPlaceholder: string;
    worries: { value: string; label: string }[];
    submit: string;
    statusLabel: string;
    pending: string;
    linkedin: string;
  };
}

const en: AgentSandboxCopy = {
  meta: {
    title: 'Agent Sandbox: a safe place to try AI agents',
    description:
      'Agent Sandbox is a ready-made, isolated space for trying AI agents, with no cloud account to set up, nothing to install and a hard spending limit. It is in development; join the early-access list.',
  },
  switchLang: { label: '한국어', href: '/ko/agent-sandbox/', lang: 'ko' },
  hero: {
    label: 'Early access · In development',
    title: 'Try AI agents without risking your laptop, your accounts or your card.',
    lede: 'Agent Sandbox is a ready-made, isolated space where you can start an AI agent and see what it can do. There is no cloud account to set up, nothing to install on your own computer, and a hard limit on what the agent can spend.',
    primary: 'Join the early-access list',
    secondary: 'See how it keeps you safe',
  },
  diagram: {
    alt: 'Diagram. On the left: your laptop, files and accounts. On the right: a separate sandbox with the agent and its tools inside. Nothing connects the sandbox to your side. Four controls sit on the sandbox boundary: spending limit, short-lived keys, activity log and stop button.',
    yours: ['Your laptop,', 'files and accounts'],
    sandbox: 'Sandbox',
    agent: 'Agent',
    tools: 'Tools',
    controls: ['Spending limit', 'Short-lived keys', 'Activity log', 'Stop button'],
  },
  risk: {
    label: 'The risk',
    title: 'An agent on your own computer can reach everything you can.',
    items: [
      {
        title: 'It deletes the wrong thing.',
        text: 'An agent that can run commands can remove files or data you did not mean it to touch.',
      },
      {
        title: 'It leaks a key.',
        text: 'API keys left in a folder or pasted into a prompt can end up somewhere you cannot take them back from.',
      },
      {
        title: 'It runs up a bill.',
        text: 'A loop that keeps calling a paid model overnight does not ask first.',
      },
      {
        title: 'You cannot tell what it did.',
        text: 'Without a record, you find out when something is already broken.',
      },
    ],
    closing: 'Telling the agent to be careful is not a control. The limits have to sit outside it.',
  },
  controls: {
    label: 'Controls',
    title: 'The agent decides how to do the task. It does not decide what it is allowed to do.',
    items: [
      {
        icon: 'box',
        title: 'Isolated',
        text: 'The agent runs in its own environment, not on your computer. It sees only what you put there.',
      },
      {
        icon: 'gauge',
        title: 'Spending limit',
        text: 'You set a cap before you start. When the cap is reached, the agent stops.',
      },
      {
        icon: 'key',
        title: 'Short-lived keys',
        text: 'The agent gets keys that expire and cover only the task, never a long-lived key of yours.',
      },
      {
        icon: 'stop',
        title: 'Stop button',
        text: 'One click stops the agent and everything it started.',
      },
      {
        icon: 'log',
        title: 'Activity log',
        text: 'Every command and tool call is recorded, so you can read what happened afterwards.',
      },
      {
        icon: 'reset',
        title: 'Reset',
        text: 'Wipe the sandbox and start clean whenever you like.',
      },
    ],
  },
  steps: {
    label: 'In three steps',
    title: 'From sign-in to a running agent in a few minutes.',
    items: [
      {
        title: 'Open your sandbox',
        text: 'Sign in and your sandbox is ready. No cloud account, no installation.',
      },
      {
        title: 'Give the agent a task',
        text: 'Choose a starter task or write your own, and set the spending limit.',
      },
      {
        title: 'Watch, stop, reset',
        text: 'Follow what it does in the activity log, stop it at any time, and reset when you are done.',
      },
    ],
    note: 'Agent Sandbox is being built. This describes how it is designed to work; details may change before early access opens.',
  },
  fit: {
    title: 'Who it is for',
    goodTitle: 'A good fit',
    good: [
      'People curious about agents who are not engineers.',
      'Founders and operations people deciding whether agents are worth adopting.',
      'Developers who do not want an agent loose on their main machine.',
    ],
    notTitle: 'Not what this is',
    not: ['A place for production workloads or sensitive company data.'],
    contact: {
      before: 'If you need agents running safely inside your own company environment, ',
      link: 'get in touch',
      after: '.',
    },
  },
  builder: {
    title: 'Who is building it',
    text: [
      'I am Kyle Jung. I build AI systems and the cloud platforms they run on, and I have spent 11 years in software and cloud engineering.',
      'My recent work includes LLM systems that run inside air-gapped and client-owned environments, and taking standing access away from a production AWS account without breaking it.',
    ],
    link: 'Read the AWS hardening case study',
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'Is it available now?',
        a: 'Not yet. It is in development. People on the early-access list get in first.',
      },
      {
        q: 'What will it cost?',
        a: 'Pricing is not set. Nothing is charged for joining the list, and you will see the price before you decide anything.',
      },
      {
        q: 'Which agents can I run?',
        a: 'That is being decided, and the answers on the sign-up form shape it. Tell me what you want to try.',
      },
      {
        q: 'Do I need an AWS or other cloud account?',
        a: 'No. That is the point.',
      },
      {
        q: 'Can I put real or sensitive data in it?',
        a: 'Please do not. It is a place to experiment, so use sample data.',
      },
      {
        q: 'What happens to my email address?',
        a: 'It is used only to tell you about early access. You can ask to be removed at any time.',
      },
    ],
  },
  join: {
    title: 'Join the early-access list.',
    text: 'Leave your email and tell me what you want an agent to do. I read every answer.',
    optional: 'optional',
    email: 'Email',
    useCase: 'What would you like an agent to do for you?',
    worry: 'What worries you most?',
    worryPlaceholder: 'Choose one',
    worries: [
      { value: 'files', label: 'Deleting or changing my files' },
      { value: 'leak', label: 'Leaking a key or password' },
      { value: 'bill', label: 'An unexpected bill' },
      { value: 'visibility', label: 'Not knowing what it did' },
      { value: 'other', label: 'Something else' },
    ],
    submit: 'Join the list',
    statusLabel: 'Status',
    pending: 'The sign-up form is being connected. Please check back shortly.',
    linkedin: 'Message me on LinkedIn in the meantime',
  },
};

const ko: AgentSandboxCopy = {
  meta: {
    title: 'Agent Sandbox: AI 에이전트를 안전하게 써 볼 수 있는 곳',
    description:
      'Agent Sandbox는 AI 에이전트를 써 볼 수 있도록 미리 준비해 둔 격리된 공간이에요. 클라우드 계정도 설치도 필요 없고, 지출 한도가 걸려 있어요. 지금 개발 중이며 얼리 액세스 신청을 받고 있어요.',
  },
  switchLang: { label: 'English', href: '/agent-sandbox/', lang: 'en' },
  hero: {
    label: '얼리 액세스 · 개발 중',
    title: '내 노트북, 계정, 카드 걱정 없이 AI 에이전트를 써 보세요.',
    lede: 'Agent Sandbox는 AI 에이전트를 바로 실행해 보고 무엇을 할 수 있는지 확인할 수 있도록 미리 준비해 둔 격리된 공간이에요. 클라우드 계정을 만들 필요도, 내 컴퓨터에 설치할 것도 없어요. 에이전트가 쓸 수 있는 금액에는 넘을 수 없는 한도가 걸려 있어요.',
    primary: '얼리 액세스 신청하기',
    secondary: '어떻게 안전하게 지키는지 보기',
  },
  diagram: {
    alt: '그림 설명. 왼쪽에는 내 노트북, 파일과 계정이 있어요. 오른쪽에는 따로 분리된 샌드박스가 있고, 그 안에 에이전트와 도구가 들어 있어요. 샌드박스에서 내 쪽으로 이어지는 선은 없어요. 샌드박스 경계에는 지출 한도, 임시 키, 활동 기록, 정지 버튼 네 가지 안전장치가 있어요.',
    yours: ['내 노트북,', '파일과 계정'],
    sandbox: '샌드박스',
    agent: '에이전트',
    tools: '도구',
    controls: ['지출 한도', '임시 키', '활동 기록', '정지 버튼'],
  },
  risk: {
    label: '위험',
    title: '내 컴퓨터에서 에이전트를 실행하면, 내가 열 수 있는 건 에이전트도 다 열 수 있어요.',
    items: [
      {
        title: '엉뚱한 것을 지워요.',
        text: '명령을 실행할 수 있는 에이전트는 건드리면 안 되는 파일이나 데이터까지 지울 수 있어요.',
      },
      {
        title: '키가 새어 나가요.',
        text: '폴더에 넣어 둔 API 키나 프롬프트에 붙여 넣은 API 키는 다시 거둬들일 수 없는 곳으로 흘러갈 수 있어요.',
      },
      {
        title: '요금이 불어나요.',
        text: '유료 모델을 밤새 반복해서 호출하는 에이전트는 먼저 물어보지 않아요.',
      },
      {
        title: '무엇을 했는지 알 수 없어요.',
        text: '기록이 없으면 뭔가 이미 망가진 뒤에야 알게 돼요.',
      },
    ],
    closing: '에이전트에게 조심하라고 말하는 것은 안전장치가 아니에요. 제한은 에이전트 바깥에 있어야 해요.',
  },
  controls: {
    label: '안전장치',
    title: '일을 어떻게 할지는 에이전트가 정해요. 무엇을 해도 되는지는 에이전트가 정하지 않아요.',
    items: [
      {
        icon: 'box',
        title: '격리',
        text: '에이전트는 내 컴퓨터가 아닌 별도의 환경에서 실행돼요. 내가 넣어 준 것만 볼 수 있어요.',
      },
      {
        icon: 'gauge',
        title: '지출 한도',
        text: '시작하기 전에 한도를 정해요. 한도에 닿으면 에이전트가 멈춰요.',
      },
      {
        icon: 'key',
        title: '임시 키',
        text: '에이전트는 그 작업에만 쓸 수 있고 곧 만료되는 키를 받아요. 내가 오래 써 온 키는 절대 넘겨주지 않아요.',
      },
      {
        icon: 'stop',
        title: '정지 버튼',
        text: '한 번만 누르면 에이전트와 에이전트가 시작한 모든 작업이 멈춰요.',
      },
      {
        icon: 'log',
        title: '활동 기록',
        text: '명령과 도구 호출이 모두 기록돼서, 무슨 일이 있었는지 나중에 읽어 볼 수 있어요.',
      },
      {
        icon: 'reset',
        title: '초기화',
        text: '원할 때 언제든 샌드박스를 비우고 처음부터 다시 시작할 수 있어요.',
      },
    ],
  },
  steps: {
    label: '세 단계로',
    title: '로그인부터 에이전트 실행까지 몇 분이면 돼요.',
    items: [
      {
        title: '샌드박스 열기',
        text: '로그인하면 샌드박스가 바로 준비돼 있어요. 클라우드 계정도, 설치도 필요 없어요.',
      },
      {
        title: '에이전트에게 할 일 주기',
        text: '준비된 예시 작업을 고르거나 직접 써 주고, 지출 한도를 정해요.',
      },
      {
        title: '지켜보고, 멈추고, 초기화하기',
        text: '활동 기록에서 에이전트가 하는 일을 따라가 보고, 언제든 멈출 수 있어요. 다 쓰면 초기화하면 돼요.',
      },
    ],
    note: 'Agent Sandbox는 지금 만들고 있어요. 여기 적힌 내용은 설계한 동작 방식이고, 얼리 액세스가 열리기 전에 세부 내용은 달라질 수 있어요.',
  },
  fit: {
    title: '누구를 위한 건가요',
    goodTitle: '잘 맞는 분',
    good: [
      '엔지니어는 아니지만 에이전트가 궁금한 분',
      '에이전트를 도입할 만한지 판단해야 하는 창업자와 운영 담당자',
      '평소 쓰는 컴퓨터에 에이전트를 풀어 두고 싶지 않은 개발자',
    ],
    notTitle: '이런 용도는 아니에요',
    not: ['실제 서비스를 운영하거나 회사의 민감한 데이터를 다루는 곳'],
    contact: {
      before: '회사 환경 안에서 에이전트를 안전하게 운영해야 한다면, ',
      link: '연락해 주세요',
      after: '.',
    },
  },
  builder: {
    title: '누가 만드나요',
    text: [
      '저는 Kyle Jung이에요. AI 시스템과 그 시스템이 돌아가는 클라우드 플랫폼을 만들고, 소프트웨어와 클라우드 엔지니어링을 11년 동안 해 왔어요.',
      '최근에는 망분리 환경과 고객사 환경 안에서 돌아가는 LLM 시스템을 만들었고, 운영 중인 AWS 계정을 멈추지 않으면서 늘 열려 있던 접근 권한을 걷어 냈어요.',
    ],
    link: 'AWS 보안 강화 사례 읽기 (영문)',
  },
  faq: {
    title: '자주 묻는 질문',
    items: [
      {
        q: '지금 바로 쓸 수 있나요?',
        a: '아직은 아니에요. 지금 개발 중이에요. 얼리 액세스를 신청한 분들께 가장 먼저 열어 드려요.',
      },
      {
        q: '가격은 얼마인가요?',
        a: '아직 정해지지 않았어요. 신청하는 데는 비용이 들지 않고, 무엇이든 결정하기 전에 가격을 먼저 확인할 수 있어요.',
      },
      {
        q: '어떤 에이전트를 실행할 수 있나요?',
        a: '지금 정하고 있어요. 신청서에 적어 주신 답변을 보고 정할 거예요. 무엇을 해 보고 싶은지 알려 주세요.',
      },
      {
        q: 'AWS 같은 클라우드 계정이 필요한가요?',
        a: '아니요. 그게 바로 이 서비스를 만드는 이유예요.',
      },
      {
        q: '실제 데이터나 민감한 데이터를 넣어도 되나요?',
        a: '넣지 말아 주세요. 실험하는 공간이니 샘플 데이터를 써 주세요.',
      },
      {
        q: '제 이메일 주소는 어떻게 쓰이나요?',
        a: '얼리 액세스 소식을 알려 드리는 데에만 써요. 언제든 삭제를 요청할 수 있어요.',
      },
    ],
  },
  join: {
    title: '얼리 액세스를 신청하세요.',
    text: '이메일을 남기고, 에이전트에게 무엇을 시키고 싶은지 알려 주세요. 답변은 제가 모두 읽어요.',
    optional: '선택',
    email: '이메일',
    useCase: '에이전트에게 어떤 일을 맡기고 싶으세요?',
    worry: '가장 걱정되는 점은 무엇인가요?',
    worryPlaceholder: '선택해 주세요',
    worries: [
      { value: 'files', label: '내 파일을 지우거나 바꾸는 것' },
      { value: 'leak', label: '키나 비밀번호가 새어 나가는 것' },
      { value: 'bill', label: '예상하지 못한 요금' },
      { value: 'visibility', label: '무엇을 했는지 모르는 것' },
      { value: 'other', label: '그 밖의 것' },
    ],
    submit: '신청하기',
    statusLabel: '안내',
    pending: '신청서를 연결하고 있어요. 조금 뒤에 다시 확인해 주세요.',
    linkedin: '그동안은 LinkedIn으로 메시지를 보내 주세요',
  },
};

export const agentSandbox: Record<Lang, AgentSandboxCopy> = { en, ko };

export const AGENT_SANDBOX_ALTERNATES = [
  { hreflang: 'en', href: '/agent-sandbox/' },
  { hreflang: 'ko', href: '/ko/agent-sandbox/' },
  { hreflang: 'x-default', href: '/agent-sandbox/' },
];
