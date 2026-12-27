import { useCallback, useState } from 'react';
import Button from './Button.jsx';
import Input from './Input.jsx';
import Textarea from './Textarea.jsx';
import Select from './Select.jsx';
import Badge from './Badge.jsx';
import { CATEGORIES, MOODS } from '../lib/constants.js';

// 등록과 수정에서 함께 쓰는 폼입니다. initialValues와 submitLabel prop으로 달라집니다.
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

  const validate = () => {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = '제목을 입력해 주세요.';
    if (!values.content.trim()) nextErrors.content = '오늘 마음을 한 줄이라도 적어 주세요.';
    if (!CATEGORIES.includes(values.category)) nextErrors.category = '카테고리를 선택해 주세요.';
    if (!MOODS.includes(values.mood)) nextErrors.mood = '지금 기분을 선택해 주세요.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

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
