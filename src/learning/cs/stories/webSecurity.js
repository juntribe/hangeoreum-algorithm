import { ask, items, sequence, text } from './story.js';

const SHOP = 'https://shop.example';

function corsStory(variant) {
  const allowed = variant === 'on';
  const s = sequence(['shop.example 페이지', '브라우저', 'api.example 서버']);
  const header = allowed ? `Access-Control-Allow-Origin:\n  ${SHOP}` : '(허용 헤더 없음)';
  const side = (body, read) => ({ panels: [text('이번 메시지', body), items('페이지가 읽은 데이터', read ? [{ text: read, state: 'now' }] : [], '', '아직 없음')] });
  s.note('shop.example의 자바스크립트가 다른 출처인 api.example의 데이터를 읽으려고 해요.', side("fetch('https://api.example/items')"));
  s.send(0, 1, "fetch('…/items')", '페이지가 브라우저에게 요청을 부탁해요.', { ...side("fetch('https://api.example/items')"),
    question: ask('출처가 다른데, 이 GET 요청이 서버까지 갈까요?', ['간다', '브라우저가 보내지 않는다'], '간다',
      '단순한 GET 요청은 서버까지 가요. 브라우저는 응답이 돌아온 뒤에 읽게 해 줄지 정해요.', '허용 여부는 서버가 응답 헤더로 알려 줘요. 응답을 받으려면 어떻게 해야 할까요?') });
  s.send(1, 2, 'GET /items', '브라우저가 어느 출처에서 온 요청인지 Origin 헤더에 적어 보내요.', side(`GET /items\nOrigin: ${SHOP}`));
  s.send(2, 1, '200 OK', allowed ? '서버가 데이터와 함께 "shop.example은 읽어도 돼요"라는 헤더를 보내요.' : '서버가 데이터를 보냈지만 허용 헤더가 없어요.', { ...side(`200 OK\n${header}\n\n["연필", "공책"]`),
    question: ask('페이지의 자바스크립트는 데이터를 읽을 수 있을까요?', ['읽는다', '못 읽는다'], allowed ? '읽는다' : '못 읽는다',
      allowed ? '서버가 이 출처를 허용했으니 브라우저가 응답을 넘겨줘요.' : '응답은 도착했지만 브라우저가 넘겨주지 않고 CORS 오류를 내요.', '응답에 이 출처를 허용한다는 헤더가 있나요?') });
  s.send(1, 0, allowed ? '["연필", "공책"]' : 'CORS 오류', allowed ? '브라우저가 데이터를 넘겨줬어요.' : '브라우저가 응답을 가로막았어요.', { ...side(allowed ? '응답을 읽을 수 있어요' : 'TypeError: Failed to fetch', allowed ? '연필, 공책' : null), state: allowed ? undefined : 'bad',
    result: allowed ? 'CORS는 막는 장치가 아니라, 서버가 허락한 출처에게 문을 열어 주는 약속이에요.' : 'CORS 오류는 프런트엔드 코드가 아니라 서버 응답 헤더를 고쳐서 풀어요. 브라우저가 지키는 규칙이라 서버끼리 부를 때는 생기지 않아요.' });
  return s.frames;
}

function xssStory(variant) {
  const escaped = variant === 'on';
  const s = sequence(['공격자', '게시판 서버', '민지의 브라우저']);
  const comment = '<script>나쁜코드()</script>';
  const html = escaped ? '&lt;script&gt;나쁜코드()&lt;/script&gt;' : comment;
  const side = (title, body, ran) => ({ panels: [text(title, body), items('민지의 브라우저에서 실행된 것', ran ? [{ text: '공격자의 스크립트', state: 'bad' }] : [], '', '없음')] });
  s.note('게시판에 댓글을 쓰면 다른 사람의 화면에도 보여요. 댓글에 글 대신 코드를 쓰면 어떻게 될까요?', side('댓글', '아직 없음'));
  s.send(0, 1, '댓글 쓰기', '공격자가 댓글 칸에 스크립트 태그를 적어 보내요.', side('댓글', comment));
  s.send(1, 1, 'DB에 저장', '서버가 댓글을 그대로 저장해요. 아직은 글자일 뿐이에요.', side('DB에 저장된 댓글', comment));
  s.send(2, 1, 'GET /board', '민지가 게시판을 열어요.', side('DB에 저장된 댓글', comment));
  s.send(1, 2, '댓글이 든 HTML', escaped ? '서버가 <와 >를 글자 표시로 바꿔서(이스케이프) 넣어요.' : '서버가 댓글을 HTML 안에 그대로 넣어요.', { ...side('받은 HTML', `<li>${html}</li>`),
    question: ask('민지의 화면에서 무슨 일이 생길까요?', ['글자로 보인다', '코드로 실행된다'], escaped ? '글자로 보인다' : '코드로 실행된다',
      escaped ? '&lt;는 화면에 <로 보이지만 태그로 읽히지 않아요.' : '브라우저는 이 태그를 게시판이 쓴 코드인지 공격자가 쓴 글인지 구별하지 못해요.', '받은 HTML에 진짜 <script> 태그가 있나요?') });
  s.send(2, 2, escaped ? '글자로 표시' : '스크립트 실행', escaped ? '댓글이 적은 그대로 글자로 보여요.' : '공격자의 코드가 게시판 페이지의 권한으로 실행돼요. 화면을 바꾸거나 민지인 척 요청할 수 있어요.', { ...side('화면', escaped ? comment : '(공격자의 코드가 화면을 조작함)', !escaped), state: escaped ? undefined : 'bad',
    result: escaped ? '사용자가 쓴 글은 내보낼 때 글자로 바꿔요. React는 중괄호로 넣은 글자를 알아서 바꿔 줘요.' : 'XSS는 남의 글이 내 페이지의 코드가 되는 사고예요. "이스케이프하기"를 골라 막아 보세요.' });
  return s.frames;
}

function csrfStory(variant) {
  const s = sequence(['민지의 브라우저', 'evil.example', 'bank.example']);
  const sent = variant !== 'samesite', token = variant === 'token';
  const cookie = `sid=S42${variant === 'samesite' ? '; SameSite=Lax' : '; SameSite=None; Secure'}`;
  const passes = sent && !token;
  const side = (body, moved) => ({ panels: [items('브라우저에 저장된 쿠키', [{ text: `bank.example  ${cookie}` }]), text('이번 메시지', body), items('은행이 한 일', moved ? [{ text: '공격자에게 100만 원 송금', state: 'bad' }] : [], '', '없음')] });
  s.note('민지는 은행에 로그인한 채로 다른 사이트를 구경해요.', side('은행 로그인 쿠키가 남아 있어요'));
  s.send(0, 1, 'GET /', '민지가 재미있어 보이는 링크를 눌러 evil.example을 열어요.', side('GET https://evil.example/'));
  s.send(1, 0, '숨은 송금 양식', '페이지에 은행으로 보내는 양식이 숨어 있고, 열리자마자 저절로 제출돼요.', { ...side('<form method="post"\n  action="https://bank.example/send">'),
    question: ask('은행으로 가는 이 POST에 로그인 쿠키가 함께 갈까요?', ['함께 간다', '빠진다'], sent ? '함께 간다' : '빠진다',
      sent ? '쿠키는 누가 요청을 시켰는지가 아니라 어디로 가는지를 보고 붙어요.' : 'SameSite=Lax 쿠키는 다른 사이트에서 시작한 POST에는 붙지 않아요.', '쿠키에 적힌 SameSite 값을 보세요.') });
  const post = `POST /send\nHost: bank.example\n${sent ? 'Cookie: sid=S42' : '(쿠키 없음)'}\n\nto=공격자&amount=1000000${token ? '\n(CSRF 토큰 없음)' : ''}`;
  s.send(0, 2, 'POST /send', '브라우저가 은행에 요청을 보내요. 민지는 아무것도 누르지 않았어요.', { ...side(post), state: 'bad',
    ...(token ? { question: ask('은행은 자기 화면에 심어 둔 토큰도 함께 확인해요. 어떻게 할까요?', ['송금한다', '거절한다'], '거절한다', '공격자의 페이지는 은행 화면에 든 토큰을 읽을 수 없어서 넣지 못했어요.', '메시지에 CSRF 토큰이 있나요?') } : {}) });
  const status = passes ? '200 송금 완료' : token ? '403 거절' : '401 로그인 필요';
  s.send(2, 0, status, passes ? '쿠키가 맞으니 은행은 민지가 보낸 요청이라고 믿어요.' : token ? '쿠키는 맞지만 토큰이 없어서 거절해요.' : '쿠키가 없으니 누구인지 몰라 거절해요.', { ...side(status, passes), state: passes ? 'bad' : undefined,
    result: passes ? 'CSRF는 내 로그인을 빌려 원하지 않은 요청을 보내게 하는 공격이에요. 방어 방법을 바꿔 다시 실행해 보세요.' : 'SameSite 쿠키와 CSRF 토큰은 함께 쓰는 경우가 많아요. 브라우저의 방어와 서버의 방어를 겹쳐 두는 거예요.' });
  return s.frames;
}

const pair = (off, on) => [{ id: 'off', label: off }, { id: 'on', label: on }];

export const webSecurity = {
  id: 'web-security',
  label: '웹 보안',
  situation: '이름이 비슷해 헷갈리는 CORS, XSS, CSRF를 같은 화면에서 비교해요. 방어를 껐다 켜며 어디에서 막히는지 봐요.',
  pick: '주제',
  examples: [
    { id: 'cors', label: 'CORS · 다른 출처의 응답 읽기', variantLabel: '서버 설정', variants: pair('허용 헤더 없음', '허용 헤더 있음'), build: corsStory },
    { id: 'xss', label: 'XSS · 남의 글이 코드로 실행됨', variantLabel: '방어', variants: pair('그대로 넣기', '이스케이프하기'), build: xssStory },
    { id: 'csrf', label: 'CSRF · 내 로그인으로 몰래 요청', variantLabel: '방어', variants: [{ id: 'off', label: '없음' }, { id: 'samesite', label: 'SameSite=Lax 쿠키' }, { id: 'token', label: 'CSRF 토큰' }], build: csrfStory },
  ],
  notes: ['브라우저 안에서만 도는 모형이라 실제 요청은 보내지 않아요. PUT이나 JSON 본문처럼 단순하지 않은 요청은 브라우저가 OPTIONS로 먼저 허락을 받아요. 이것을 사전 요청(preflight)이라고 해요.'],
  links: [{ cs: 'login', label: '로그인 유지 복습하기' }, { href: 'https://developer.mozilla.org/ko/docs/Web/HTTP/Guides/CORS', label: 'MDN CORS 안내' },
    { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html', label: 'OWASP CSRF 방어 안내' }],
};
