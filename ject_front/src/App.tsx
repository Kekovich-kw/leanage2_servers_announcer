import './App.css'

import { 
  BrowserRouter as Router, 
  Routes, 
  Route 
} from 'react-router-dom'


import HomePage from './pages/HomePage'
import Layout from './Layout/Layout'
import RentalPage from './pages/RentalPage'
import UserAgreePage from './pages/UserAgreePage'
import ContactsPage from './pages/ContactsPage'
import AdminPanel from './pages/AdminPanel'
import EditorPanel from './components/EditorPanel'

function App() {
  

  return (
    <>
      <Router>
        <Routes>
          <Route path='/' element={<Layout />} >
            <Route index element={<HomePage />} />
            <Route path='/rental' element={<RentalPage />} />
            <Route path='/user_agreement' element={<UserAgreePage />} />
            <Route path='/contacts' element={<ContactsPage/>}/>
          </Route>
          <Route path='/x5y6z_admin' element={<AdminPanel />} />
          <Route path='/admin/editor' element={<EditorPanel />}/>
          <Route path='*' element={<div className='w-full min-h-screen flex flex-col justify-center items-center'><h1 className='text-4xl text-white'>404</h1><h2>Страница не найдена</h2></div>}/>
        </Routes>
      </Router>
    </>
  )
}

export default App
