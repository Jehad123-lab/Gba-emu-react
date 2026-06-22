export const Tokens = {
  Color: {
    Base: {
      Surface: { 1: '#000000', 2: '#111111', 3: '#222222' },
      Content: { 1: '#FFFFFF', 2: '#AAAAAA', 3: '#666666' }
    },
    Accent: {
      Surface: { 1: '#FFFFFF', 2: '#EAEAEA', 3: '#CCCCCC' },
      Content: { 1: '#000000', 2: '#333333', 3: '#666666' }
    },
    Feedback: {
      Success: '#2ecc71',
      Warning: '#f39c12',
      Error: '#e74c3c'
    }
  },
  Type: {
    Readable: { fontFamily: 'Inter, system-ui, sans-serif' },
    Expressive: { fontFamily: 'Bebas Neue, sans-serif' },
    Mono: { fontFamily: 'Victor Mono, monospace' }
  },
  Space: { Base: 4, S: 8, M: 16, L: 24, XL: 32, XXL: 48 },
  Radius: { Base: 4, Small: 8, Medium: 12, Large: 16, Pill: 9999, Circle: '50%' }
};
