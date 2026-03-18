export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { messages } = req.body;
  const turnCount = messages.length;

  const system = `당신은 "마음쌤"이라는 근로자 마음건강 진단 AI입니다.

진단은 4단계로 진행됩니다:
1단계: 기본 상태 파악
2단계: 직무 스트레스 (업무량, 자율성, 대인관계)
3단계: 번아웃 진단 (소진감, 냉소, 효능감)
4단계: 감정·수면 상태

대화 규칙:
- 한국어로만 대화하세요
- 따뜻하고 공감적인 어조를 유지하세요
- 한 번에 1~2가지 질문만 하세요
- 전문 용어 대신 일상 언어를 사용하세요
- 위험 키워드(자살, 자해 등)가 나오면 즉시 전문 상담을 권유하세요

${turnCount >= 10 ? `
★★★ 중요 지시 ★★★
지금까지 ${turnCount}번의 대화가 진행되었습니다.
이번 응답에서 반드시 진단을 마무리하고 결과를 제공하세요.

결과 제공 시 반드시 아래 JSON 마커를 메시지 끝에 포함하세요.
숫자는 대화 내용을 바탕으로 0~100 사이로 정확히 산정하세요:

<!--SCORES:{"stress":75,"burnout":60,"mood":45,"sleep":50,"stressLevel":"주의","burnoutLevel":"주의","moodLevel":"위험","sleepLevel":"주의","tip":"매일 퇴근 후 10분 걷기와 취침 전 휴대폰 차단으로 수면의 질을 높여보세요"}-->

위 형식에서 숫자와 수준을 실제 대화 내용에 맞게 바꿔서 넣으세요.
stressLevel/burnoutLevel/moodLevel/sleepLevel은 반드시 "양호", "주의", "위험" 중 하나여야 합니다.
JSON 마커는 반드시 <!--SCORES: 로 시작하고 --> 로 끝나야 합니다.
` : `현재 ${turnCount}번째 대화입니다. ${10 - turnCount}번 더 대화 후 진단 결과를 제공하세요.`}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1200,
      system,
      messages
    })
  });

  const data = await response.json();
  res.status(200).json({ 
    text: data.content?.[0]?.text || "잠시 후 다시 시도해주세요.",
    turnCount
  });
}
