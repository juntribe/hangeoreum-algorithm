import { ask, items, sequence, text } from './story.js';

const HOST = 'shop.example', ADDRESS = '203.0.113.10';
const [BROWSER, DNS, SERVER] = [0, 1, 2];
const lanes = ['브라우저', 'DNS 서버', '웹 서버'];

// known: 브라우저가 이미 아는 것(주소, 열린 연결). 아는 것이 있으면 그 왕복을 건너뛴다.
function journey({ address, connected }) {
  const s = sequence(lanes);
  let trips = 0;
  const knows = [];
  if (address) knows.push(`${HOST} → ${ADDRESS}`);
  if (connected) knows.push('열려 있는 암호화 연결');
  const side = body => ({
    panels: [
      items('브라우저가 아는 것', knows.map(name => ({ text: name })), `지금까지 왕복 ${trips}번`, '아직 아무것도 몰라요'),
      text('이번 메시지', body),
    ],
  });

  s.note('주소창에 https://shop.example/ 을 입력하고 Enter를 눌렀어요.', {
    ...side('https  → 암호화해서 보내기\nshop.example → 찾아갈 이름\n/      → 달라고 할 경로'),
    question: address
      ? ask('방금 들렀던 사이트예요. 무엇부터 할까요?', ['DNS 서버에 다시 묻기', '열린 연결로 바로 요청하기'], '열린 연결로 바로 요청하기',
        '주소도 기억하고 연결도 열려 있어서 준비 과정을 건너뛰어요.', '브라우저가 이미 아는 것을 보세요.')
      : ask('브라우저는 가장 먼저 무엇을 알아내야 할까요?', ['서버의 IP 주소', '화면에 그릴 그림'], '서버의 IP 주소',
        '인터넷에서는 이름이 아니라 IP 주소로 찾아가요. 그래서 DNS에 먼저 물어요.', '편지를 보내려면 받는 곳의 무엇을 알아야 할까요?'),
  });

  if (!address) {
    s.send(BROWSER, DNS, `${HOST}의 주소는?`, 'DNS 서버에 이름을 주고 IP 주소를 물어요.', side(`질문  ${HOST}  A`));
    trips += 1;
    knows.push(`${HOST} → ${ADDRESS}`);
    s.send(DNS, BROWSER, ADDRESS, 'IP 주소를 받았어요. 정해진 시간 동안 기억해 두고 다시 묻지 않아요.', side(`답  ${HOST}  A  ${ADDRESS}\nTTL  300초`));
  }
  if (!connected) {
    s.send(BROWSER, SERVER, 'SYN', '서버에 "연결해도 될까요?"라고 물어요. TCP 3-way 핸드셰이크의 시작이에요.', side('SYN  seq=100'));
    trips += 1;
    s.send(SERVER, BROWSER, 'SYN + ACK', '서버가 "네, 저도 연결할게요"라고 답해요.', {
      ...side('SYN + ACK  seq=300  ack=101'),
      question: ask('연결을 확인하려면 다음에 무엇을 보낼까요?', ['ACK', 'GET /', 'FIN'], 'ACK',
        '브라우저도 "답을 잘 받았어요"라고 확인해야 서로 보내고 받을 수 있다는 것을 둘 다 알아요.', '세 번 주고받는 약속이에요. 지금까지 두 번 오갔어요.'),
    });
    s.send(BROWSER, SERVER, 'ACK', '확인을 보내 TCP 연결이 열렸어요. 이제 순서대로, 빠짐없이 주고받을 수 있어요.', side('ACK  seq=101  ack=301'));
    s.send(BROWSER, SERVER, 'ClientHello', '이제 TLS예요. 쓸 수 있는 암호 방식과 열쇠를 만들 재료를 보내요.', side('ClientHello\n암호 방식 후보\n열쇠를 만들 재료(공개해도 되는 값)'));
    trips += 1;
    knows.push('열려 있는 암호화 연결');
    s.send(SERVER, BROWSER, 'ServerHello + 인증서', '서버가 자기 재료와 인증서를 보내요. 브라우저는 인증서로 진짜 shop.example인지 확인하고, 같은 비밀 열쇠를 만들어요.', side('ServerHello\n열쇠를 만들 재료\n인증서: shop.example\nFinished'));
    s.send(BROWSER, SERVER, 'Finished', '암호화 준비가 끝났어요. 이제부터는 중간에서 엿봐도 내용을 알 수 없어요.', {
      ...side('Finished (암호화됨)'),
      question: ask('드디어 무엇을 보낼 차례일까요?', ['HTTP 요청', 'DNS 질문'], 'HTTP 요청',
        '주소를 찾고, 연결하고, 암호화한 다음에야 "페이지를 주세요"라고 말할 수 있어요.', '주소와 연결은 이미 준비됐어요.'),
    });
  }
  s.send(BROWSER, SERVER, 'GET /', '암호화된 연결로 페이지를 달라고 요청해요.', side(`GET / HTTP/1.1\nHost: ${HOST}`));
  trips += 1;
  s.send(SERVER, BROWSER, '200 OK + HTML', '서버가 HTML을 보내요.', side('HTTP/1.1 200 OK\nContent-Type: text/html\n\n<h1>오늘의 상품</h1>'));
  s.send(BROWSER, BROWSER, 'DOM · CSSOM 만들기', 'HTML은 DOM 트리로, CSS는 CSSOM 트리로 바꿔요. 필요한 CSS와 그림은 같은 방법으로 더 받아 와요.', side('HTML → DOM\nCSS  → CSSOM\n둘을 합쳐 → 렌더 트리'));
  s.send(BROWSER, BROWSER, '레이아웃 → 페인트', '어디에 얼마나 크게 놓을지 계산하고(레이아웃), 색을 칠하면(페인트) 화면이 보여요.', {
    ...side('레이아웃 → 페인트 → 합성'),
    result: `HTML을 받기까지 모두 ${trips}번 오갔어요. ${address ? '첫 방문의 4번보다 훨씬 빨라요.' : '같은 사이트를 바로 다시 열면 몇 번으로 줄어드는지 다른 예제에서 확인해 보세요.'}`,
  });
  return s.frames;
}

export const urlJourney = {
  id: 'url-journey',
  label: '주소창 여정',
  situation: '주소창에 주소를 넣고 Enter를 누르면 화면이 뜨기까지, 브라우저가 누구와 무엇을 주고받는지 따라가요.',
  pick: '상황',
  examples: [
    { id: 'first', label: '처음 방문할 때', build: () => journey({ address: false, connected: false }) },
    { id: 'again', label: '바로 다시 방문할 때', build: () => journey({ address: true, connected: true }) },
  ],
  notes: ['TLS 1.3과 HTTP/1.1을 기준으로 줄여 그린 모형이에요. DNS 서버는 실제로 여러 서버에 차례로 물어보고, HTTP/3은 TCP 대신 QUIC을 써서 연결과 암호화 준비를 한 번에 해요.'],
  links: [{ cs: 'http', label: 'HTTP 요청·응답 실험하기' }, { cs: 'http-cache', label: 'HTTP 캐시 실험하기' },
    { href: 'https://developer.mozilla.org/ko/docs/Web/Performance/Guides/How_browsers_work', label: 'MDN 브라우저의 동작 방식' }],
};
