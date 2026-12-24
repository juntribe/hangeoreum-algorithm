import { ask, items, sequence } from './story.js';

const [BROWSER, SERVER] = [0, 1];
const lanes = ['브라우저', '서버'];

// 서버가 요청을 받아들이는지 정하는 규칙. 세션은 서버의 목록을 보고, 토큰은 서명과 만료 시각만 본다.
export function authorize(kind, server, credential) {
  if (kind === 'session') return server.sessions.includes(credential) ? 200 : 401;
  return credential.signedBy === server.key && server.now < credential.expires ? 200 : 401;
}

export function loginStory(kind, event) {
  const session = kind === 'session';
  const s = sequence(lanes);
  const server = { sessions: [], key: 'K1', now: 0 };
  const credential = session ? 'S42' : { signedBy: 'K1', expires: 15 };
  const name = session ? '세션 ID S42' : '토큰 (민지, 15분 뒤 만료, 서명)';
  const cookie = session ? 'Cookie: sid=S42' : 'Cookie: token=…';
  let browser = [], thief = false;
  const state = () => ({ panels: [
    items('브라우저 쿠키', browser.map(value => ({ text: value })), '요청할 때 자동으로 함께 가요'),
    session
      ? items('서버 메모리의 세션 목록', server.sessions.map(id => ({ text: `${id} → 민지` })), '누가 로그인했는지 서버가 기억해요')
      : items('서버가 가진 것', [{ text: '서명 열쇠 (설정에 저장)' }], '로그인한 사람 목록은 없어요'),
    ...(thief ? [items('공격자가 가진 것', [{ text: name + ' 복사본', state: 'bad' }])] : []),
  ] });

  s.note('HTTP는 요청마다 처음 만난 것처럼 대해요. 로그인을 기억하려면 표시가 필요해요.', state());
  s.send(BROWSER, SERVER, 'POST /login', '아이디와 비밀번호를 보내요. 이때 한 번만 보내요.', state());
  if (session) server.sessions.push('S42');
  s.send(SERVER, SERVER, session ? '세션 목록에 적기' : '토큰에 서명하기', session
    ? '비밀번호가 맞아요. 서버가 S42라는 번호를 만들어 목록에 적어요.'
    : '비밀번호가 맞아요. 서버가 "민지, 15분 뒤 만료"라고 적고 자기 열쇠로 서명해요.', state());
  browser = [name];
  s.send(SERVER, BROWSER, 'Set-Cookie', session ? '번호만 쿠키에 담아 줘요. 민지라는 정보는 서버에 있어요.' : '서명한 토큰을 통째로 줘요. 서버는 따로 적어 두지 않아요.', state());
  s.send(BROWSER, SERVER, 'GET /me + 쿠키', `다음 요청에는 비밀번호 대신 쿠키가 함께 가요. (${cookie})`, state());
  s.send(SERVER, BROWSER, '200 민지님', session ? 'S42를 목록에서 찾았어요. 민지예요.' : '서명이 내 것이고 만료 전이에요. 목록을 찾지 않아도 민지인 것을 알아요.', state());

  const copied = event === 'logout';
  if (copied) {
    thief = true;
    s.note('그런데 누군가 이 값을 몰래 복사해 갔어요.', state());
    if (session) server.sessions.length = 0;
    browser = [];
    s.send(BROWSER, SERVER, 'POST /logout', session ? '민지가 로그아웃해요. 서버가 목록에서 S42를 지우고 쿠키도 지워요.' : '민지가 로그아웃해요. 브라우저의 쿠키를 지워요. 서버에는 지울 것이 없어요.', state());
  } else {
    if (session) server.sessions.length = 0;
    s.send(SERVER, SERVER, '서버 재시작', session ? '서버를 껐다 켰어요. 메모리에 있던 목록이 사라졌어요.' : '서버를 껐다 켰어요. 서명 열쇠는 설정에 있어서 그대로예요.', { ...state(), state: 'bad' });
  }
  server.now = 5;
  const status = authorize(kind, server, credential);
  const last = s.frames.at(-1);
  last.question = ask(copied ? '5분 뒤 공격자가 복사한 값으로 요청하면?' : '같은 쿠키로 다시 요청하면?',
    ['200 받아 줌', '401 다시 로그인'], status === 200 ? '200 받아 줌' : '401 다시 로그인',
    session ? '서버 목록에 S42가 없어요. 목록이 기준이라서 누구인지 알 수 없어요.' : '서명이 맞고 만료 전이에요. 서버는 그것만 확인하니 그대로 통과해요.',
    session ? '서버의 세션 목록에 S42가 남아 있나요?' : '서버가 확인하는 것은 서명과 만료 시각이에요. 둘 중 바뀐 것이 있나요?');
  s.send(BROWSER, SERVER, copied ? 'GET /me (공격자)' : 'GET /me + 쿠키', copied ? '공격자가 복사한 값을 보내요.' : '아까와 똑같은 쿠키를 보내요.', { ...state(), state: copied ? 'bad' : undefined });
  const results = {
    'session-restart': '메모리에만 둔 세션은 서버와 함께 사라져요. 그래서 실무에서는 세션을 Redis 같은 공용 저장소에 둬요.',
    'session-logout': '세션은 서버가 목록에서 지우면 바로 막을 수 있어요. 대신 요청마다 목록을 찾아봐야 해요.',
    'token-restart': '토큰은 서버가 기억하지 않아도 되니 서버가 꺼지거나 여러 대로 늘어나도 괜찮아요.',
    'token-logout': '한 번 준 토큰은 만료될 때까지 막기 어려워요. 그래서 액세스 토큰은 짧게 만들고, 오래가는 리프레시 토큰은 서버가 따로 관리해요.',
  };
  s.send(SERVER, BROWSER, status === 200 ? '200 민지님' : '401 로그인 필요', status === 200 ? '서명과 만료 시각만 보고 받아 줬어요.' : '목록에 없는 번호라서 거절했어요.', {
    ...state(), state: (status === 200) === copied ? 'bad' : undefined, result: results[`${kind}-${event}`],
  });
  return s.frames;
}

const events = [{ id: 'restart', label: '서버를 껐다 켜면' }, { id: 'logout', label: '값을 복사당한 뒤 로그아웃하면' }];

export const loginState = {
  id: 'login',
  label: '로그인 유지',
  situation: '비밀번호는 한 번만 입력했는데 다음 페이지에서도 로그인되어 있어요. 누가 무엇을 기억하고 있을까요?',
  pick: '방식',
  examples: [
    { id: 'session', label: '세션', build: event => loginStory('session', event), variantLabel: '생긴 일', variants: events },
    { id: 'token', label: '토큰 (JWT)', build: event => loginStory('token', event), variantLabel: '생긴 일', variants: events },
  ],
  notes: ['JWT의 내용은 암호화된 것이 아니라 누구나 읽을 수 있어요. 서명은 내용이 바뀌지 않았다는 것만 보증하니 비밀번호 같은 값은 담지 않아요.'],
  links: [{ cs: 'web-security', label: '쿠키를 노리는 공격 막아 보기' }, { cs: 'load-balancing', label: '서버가 여러 대일 때 살펴보기' },
    { href: 'https://www.rfc-editor.org/rfc/rfc7519.html', label: 'RFC 7519 JWT' }],
};
