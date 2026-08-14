import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DataProvider } from './context/DataContext'
import { MenuProvider } from './context/MenuContext'
import { Agenda } from './pages/Agenda'
import { ClienteDetalhe } from './pages/ClienteDetalhe'
import { Clientes } from './pages/Clientes'
import { Configuracoes } from './pages/Configuracoes'
import { Financeiro } from './pages/Financeiro'
import { Home } from './pages/Home'
import { Servicos } from './pages/Servicos'

// HashRouter evita problemas de roteamento quando o PWA é instalado e aberto
// direto da tela inicial (sem precisar configurar rewrite no servidor).
export default function App() {
  return (
    <DataProvider>
      <HashRouter>
        <MenuProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/clientes/:id" element={<ClienteDetalhe />} />
              <Route path="/agenda" element={<Agenda />} />
              <Route path="/servicos" element={<Servicos />} />
              <Route path="/financeiro" element={<Financeiro />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
            </Routes>
          </Layout>
        </MenuProvider>
      </HashRouter>
    </DataProvider>
  )
}
