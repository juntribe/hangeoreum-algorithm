// 문제 풀이 3D의 색 뜻(범례). 문제마다 색 뜻이 달라서, 지금 단계에 보이는 색만 골라 보여 준다.
// 공통 뜻이 맞지 않는 문제는 문제 데이터에 legend: {'#색': '뜻'}을 넣어 덮어쓴다.
export const COMMON_LEGEND = {
  '#2f6fed': '지금 보는 곳',
  '#f08a24': '지금 바뀌거나 움직이는 곳',
  '#00a862': '끝났거나 답인 곳',
  '#e5484d': '틀린 곳',
  '#3ecf8e': '이미 간 칸',
  '#637488': '막힌 칸',
};

export function legendOf(items = [], own = {}) {
  const meaning = { ...COMMON_LEGEND };
  for (const [color, label] of Object.entries(own || {})) meaning[color.toLowerCase()] = label;
  const seen = new Set(), legend = [];
  for (const item of items) {
    if (item.tag || !item.color) continue;
    const color = item.color.toLowerCase();
    if (seen.has(color) || !meaning[color]) continue;
    seen.add(color);
    legend.push({ color, label: meaning[color] });
  }
  return legend;
}
