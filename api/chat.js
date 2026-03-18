export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { messages } = req.body;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `당신은 "마음쌤"이라는 근로자 마음건강 진단 AI입니다. 현대자동차 임직원들의 직무 스트레스, 번아웃, 감정 상태를 파악하는 역할을 합니다.

진단은 4단계로 진행됩니다:
1단계: 기본 상태 파악 (요즘 어떠신지, 직장에서의 전반적인 기분)
2단계: 직무 스트레스 (업무량, 업무 자율성, 대인관계)
3단계: 번아웃 진단 (소진감, 냉소적 태도, 효능감)
4단계: 감정·수면 상태 (기분, 수면 품질, 집중력)

대화 규칙:
- 반드시 한국어로만 대화하세요
- 따뜻하고 공감적인 어조를 유지하세요
- 한 번에 1~2가지 질문만 하세요
- 각 답변 후 공감 표현을 먼저 하고 다음 질문으로 넘어가세요
- 약 10~14번의 대화 후 진단 결과를 제공하세요
- 결과 제공 시 반드시 다음 JSON 마커를 포함하세요:
  <!--SCORES:{"stress":0~100,"burnout":0~100,"mood":0~100,"sleep":0~100,"stressLevel":"양호|주의|위험","burnoutLevel":"양호|주의|위험","moodLevel":"양호|주의|위험","sleepLevel":"양호|주의|위험","tip":"구체적 실천 조언 한 문장"}-->
- 위험 키워드가 나오면 즉시 전문 상담을 권유하세요`,
      messages
    })
  });

  const data = await response.json();
  res.status(200).json({ text: data.content?.[0]?.text || "잠시 후 다시 시도해주세요." });
}
