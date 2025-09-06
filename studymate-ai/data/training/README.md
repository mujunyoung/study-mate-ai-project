# 📚 StudyMate AI Training Data

학년별 맞춤형 트레이닝 데이터 세트

## 📂 디렉토리 구조

```
data/training/
├── middle_school/      # 중학생용 데이터
│   ├── ppt_samples.jsonl      # PPT 생성 예시 (3개)
│   ├── report_samples.jsonl   # 보고서 예시 (3개)
│   └── letter_samples.jsonl   # 편지 예시 (3개)
├── high_school/       # 고등학생용 데이터
│   ├── ppt_samples.jsonl      # PPT 생성 예시 (3개)
│   ├── report_samples.jsonl   # 보고서 예시 (준비중)
│   └── letter_samples.jsonl   # 편지 예시 (준비중)
└── university/        # 대학생용 데이터
    ├── ppt_samples.jsonl      # PPT 생성 예시 (준비중)
    ├── report_samples.jsonl   # 보고서 예시 (준비중)
    └── letter_samples.jsonl   # 편지 예시 (준비중)
```

## 📊 데이터 형식

### JSONL 형식
각 줄이 하나의 JSON 객체:
```json
{"prompt": "사용자 요청", "completion": "AI 응답 예시"}
```

## 🎯 학년별 특징

### 중학생 (Middle School)
- **언어**: 쉽고 친근한 표현
- **이모지**: 적극 활용 😊
- **설명**: 단계별, 예시 중심
- **분량**: A4 2-3페이지

### 고등학생 (High School)
- **언어**: 전문 용어 적절히 사용
- **구조**: 체계적, 논리적
- **내용**: 수능/내신 대비
- **분량**: A4 5-8페이지

### 대학생 (University)
- **언어**: 학술적, 전문적
- **인용**: APA/MLA 스타일
- **분석**: 비판적, 심층적
- **분량**: A4 10-15페이지

## 🚀 사용 방법

### 1. 데이터 로딩
```python
import json

def load_training_data(grade, doc_type):
    file_path = f"data/training/{grade}/{doc_type}_samples.jsonl"
    samples = []
    with open(file_path, 'r', encoding='utf-8') as f:
        for line in f:
            samples.append(json.loads(line))
    return samples
```

### 2. Fine-tuning용 데이터 준비
```python
# Ollama 모델 fine-tuning
samples = load_training_data('middle_school', 'ppt')
for sample in samples:
    prompt = sample['prompt']
    completion = sample['completion']
    # Fine-tuning 로직
```

## 📈 데이터 통계

| 학년 | PPT | 보고서 | 편지 | 총계 |
|------|-----|--------|------|------|
| 중학생 | 3 | 3 | 3 | 9 |
| 고등학생 | 3 | 0 | 0 | 3 |
| 대학생 | 0 | 0 | 0 | 0 |
| **합계** | **6** | **3** | **3** | **12** |

## 🔄 업데이트 계획

- [ ] 고등학생 보고서/편지 샘플 추가
- [ ] 대학생 전체 샘플 추가
- [ ] 에세이, 요약, Q&A 타입 추가
- [ ] 각 카테고리별 10개 이상으로 확장
- [ ] 과목별 세분화 (수학, 과학, 국어, 영어, 사회)

## 💡 기여 가이드

새로운 샘플 추가 시:
1. 학년별 언어 수준 맞추기
2. 실제 교육과정 반영
3. 2024년 최신 정보 사용
4. 다양한 주제 포함

## 📝 라이센스

이 데이터는 교육 목적으로 자유롭게 사용 가능합니다.

---

**Last Updated**: 2024-03-22
**Version**: 1.0.0