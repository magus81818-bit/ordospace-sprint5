// UI CONFIG LAYER
// Tailwind CDN이 읽는 디자인 토큰 설정이다.
// 색상, 폰트, 그림자, 반응형 기준처럼 UI 전체의 시각 기준을 관리한다.
// 장기적으로 빌드 도구를 쓰게 되면 이 설정은 Tailwind 설정 파일로 옮길 수 있다.
// 디자인 시스템 토큰을 Tailwind로 확장
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          bg: { primary: '#FFFFFF', secondary: '#FAFAFA', tertiary: '#F5F5F5' },
          bd: { default: '#E5E5E5', emphasis: '#D4D4D4', strong: '#A3A3A3' },
          tx: { primary: '#0A0A0A', secondary: '#525252', tertiary: '#A3A3A3', inverse: '#FFFFFF' },
          brand: { primary: '#10B981', hover: '#059669', light: '#ECFDF5', ring: 'rgba(16,185,129,0.18)' },
          st: {
            okfg: '#10B981', okbg: '#ECFDF5', okbd: '#A7F3D0',
            warnfg: '#F59E0B', warnbg: '#FFFBEB', warnbd: '#FDE68A',
            critfg: '#EF4444', critbg: '#FEF2F2', critbd: '#FECACA',
            pendfg: '#3B82F6', pendbg: '#EFF6FF', pendbd: '#BFDBFE',
            rejfg: '#6B7280', rejbg: '#F3F4F6', rejbd: '#D1D5DB',
          }
        },
        fontFamily: {
          sans: ['"Pretendard Variable"', 'Pretendard', 'Inter', 'system-ui', 'sans-serif'],
          logo: ['"Orbitron"', 'Inter', 'system-ui', 'sans-serif'],
        },
        boxShadow: {
          subtle: '0 1px 2px rgba(0,0,0,0.04)',
          card: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
          modal: '0 10px 25px rgba(0,0,0,0.1)',
        }
      }
    }
  };

