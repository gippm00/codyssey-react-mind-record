export const CATEGORIES = ['호흡', '상담', '독서', '일상'];
export const MOODS = ['평온해요', '기뻐요', '보통이에요', '지쳐요', '슬퍼요', '불안해요'];

export const formatDate = (value) => {
  if (!value) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value));
};
