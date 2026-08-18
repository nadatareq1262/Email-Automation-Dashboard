import { useState } from 'react'
import AIContentGenerator from './components/AIContentGenerator'

import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <AIContentGenerator />
    </>
  )
}

export default App;
