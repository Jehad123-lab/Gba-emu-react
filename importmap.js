window.importmap = {
  imports: {
    "react": "https://esm.sh/react@18.2.0",
    "react-dom": "https://esm.sh/react-dom@18.2.0",
    "framer-motion": "https://esm.sh/framer-motion@12.23.24?external=react,react-dom",
    "lucide-react": "https://esm.sh/lucide-react?external=react,react-dom"
  }
};

const script = document.createElement('script');
script.type = 'importmap';
script.textContent = JSON.stringify(window.importmap);
document.head.appendChild(script);
