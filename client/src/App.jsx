import { BrowserRouter as Router } from 'react-router-dom'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-800">Task Management System</h1>
          <p className="mt-4 text-gray-600">Welcome to your task management application</p>
        </div>
      </div>
    </Router>
  )
}

export default App
