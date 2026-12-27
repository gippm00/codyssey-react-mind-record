import { useCallback, useState } from 'react';
import Button from './Button.jsx';
import Input from './Input.jsx';
import Textarea from './Textarea.jsx';
import Select from './Select.jsx';
import Badge from './Badge.jsx';
import { CATEGORIES, MOODS } from '../lib/constants.js';

// 등록과 수정에서 함께 쓰는 폼입니다. initialValues와 submitLabel prop으로 달라집니다.
//
// props(부모 페이지가 내려주는 값, 폼이 바꿀 수 없음):
//   initialValues — 처음 채울 값. 등록은 빈 값, 수정은 기존 기록 값
//   submitLabel   — 제출 버튼 글자. 등록은 "기록 저장하기", 수정은 "수정 저장하기"
//   onSubmit      — 제출 때 부모가 실행할 저장 함수. 등록은 insert, 수정은 update
// state(폼 내부에서 스스로 바꾸는 값):
//   values — 입력 중인 값. 입력 이벤트마다 바뀌어 미리보기가 즉시 따라 바뀜
//   errors — 필드별 검증 에러 문구. 입력하면 그 필드 에러만 지워짐
//   submitError, submitting — 저장 실패 문구와 제출 중 여부(버튼 비활성화)
// 흐름: 부모가 props로 "시작값과 저장 방법"을 주고, 폼은 state로 입력을 모았다가
//   제출 때 onSubmit(values)를 불러 부모에게 값을 올려보냅니다.
export default function ItemForm({ initialValues, submitLabel = '저장하기', onSubmit }) {
  // controlled input: 입력값을 상태로 들고 있어 미리보기와 검증을 바로 할 수 있습니다.
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  }, []);

  // 필드별 검증 규칙 (하나라도 어기면 제출하지 않고 필드 근처에 문구 표시):
  //   title    — 공백을 뺀 글자가 있어야 함 (필수)
  //   content  — 공백을 뺀 글자가 있어야 함 (필수)
  //   category — CATEGORIES(호흡/상담/독서/일상) 중 하나여야 함
  //   mood     — MOODS(평온해요/기뻐요/보통이에요/지쳐요/슬퍼요/불안해요) 중 하나여야 함
  const validate = () => {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = '제목을 입력해 주세요.';
    if (!values.content.trim()) nextErrors.content = '오늘 마음을 한 줄이라도 적어 주세요.';
    if (!CATEGORIES.includes(values.category)) nextErrors.category = '카테고리를 선택해 주세요.';
    if (!MOODS.includes(values.mood)) nextErrors.mood = '지금 기분을 선택해 주세요.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // 제출 비동기 흐름은 조회 비동기 흐름(훅의 useEffect 조회)과 다릅니다.
  // 조회는 화면이 뜰 때 자동으로 시작되지만, 제출은 사용자가 버튼을 누른
  // 이벤트에서 시작되고, 검증 → 제출 중 표시 → 성공 시 부모가 페이지 이동,
  // 실패 시 입력값을 지우지 않고 실패 문구를 남기는 순서로 진행됩니다.
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit({
        title: values.title.trim(),
        content: values.content.trim(),
        category: values.category,
        mood: values.mood,
      });
    } catch (error) {
      // 요청이 실패하면 화면에 그대로 보여줍니다.
      setSubmitError(`저장에 실패했어요: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-layout">
      <form className="item-form" onSubmit={handleSubmit} noValidate>
        <Input id="title" name="title" label="제목" placeholder="예: 아침 조식호흡 3분"
          value={values.title} onChange={handleChange} error={errors.title} />
        <div className="form-row">
          <Select id="category" name="category" label="카테고리" options={CATEGORIES}
            value={values.category} onChange={handleChange} error={errors.category} />
          <Select id="mood" name="mood" label="지금 기분" options={MOODS}
            value={values.mood} onChange={handleChange} error={errors.mood} />
        </div>
        <Textarea id="content" name="content" label="마음 메모" placeholder="오늘 마음은 어땠나요?"
          value={values.content} onChange={handleChange} error={errors.content} />
        {submitError && <p className="submit-error" role="alert">{submitError}</p>}
        <Button type="submit" loading={submitting}>{submitLabel}</Button>
      </form>

      {/* 입력 이벤트 → 상태 변경 → 미리보기 화면이 바로 바뀝니다. */}
      <aside className="preview" aria-label="미리보기">
        <p className="preview-label">미리보기</p>
        <div className="card">
          <div className="card-badges">
            <Badge>{values.category}</Badge>
            <Badge tone="mood">{values.mood}</Badge>
          </div>
          <h3>{values.title || '제목이 여기에 보여요'}</h3>
          <p className="card-content">{values.content || '마음 메모가 여기에 보여요.'}</p>
        </div>
      </aside>
    </div>
  );
}
