import { useState } from 'react'
import TelaInicial from './components/TelaInicial'
import FormularioDias, { criarDiasVazios } from './components/FormularioDias'
import Resultados from './components/Resultados'
import { diasValidos } from './calculos'

function App() {
  const [tela, setTela] = useState('inicial')
  const [dias, setDias] = useState(criarDiasVazios)
  const [semanasAnteriores, setSemanasAnteriores] = useState({ passada: null, retrasada: null })

  const handleGerarAnalise = () => {
    if (diasValidos(dias).length === 0) return
    setTela('resultados')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleVoltar = () => {
    setTela('formulario')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleLimpar = () => {
    setDias(criarDiasVazios())
    setSemanasAnteriores({ passada: null, retrasada: null })
    setTela('inicial')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <>
      {tela === 'inicial' && (
        <TelaInicial onComecar={() => { setTela('formulario'); window.scrollTo({ top: 0, behavior: 'instant' }) }} />
      )}
      {tela === 'formulario' && (
        <FormularioDias
          dias={dias}
          setDias={setDias}
          semanasAnteriores={semanasAnteriores}
          setSemanasAnteriores={setSemanasAnteriores}
          onGerarAnalise={handleGerarAnalise}
          onVoltar={() => { setTela('inicial'); window.scrollTo({ top: 0, behavior: 'instant' }) }}
        />
      )}
      {tela === 'resultados' && (
        <Resultados
          dias={dias}
          semanasAnteriores={semanasAnteriores}
          onVoltar={handleVoltar}
          onLimpar={handleLimpar}
        />
      )}
    </>
  )
}

export default App
