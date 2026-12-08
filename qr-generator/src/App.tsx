import QRCodeStyling, {
  type CornerSquareType,
  type DotType
} from 'qr-code-styling'
import { useState, useRef } from 'react'
import './App.css'

function App() {
  const [tipoQr, setTipoQr] = useState('URL')
  const [direccion, setDireccion] = useState('')
  const [placeholder, setPlaceholder] = useState('https//:example.com')
  const [types, setTypes] = useState('')
  const [bg, setBg] = useState('#ffffff')
  const [fg, setFg] = useState('#000000')
  const [qrStyle, setQrStyle] = useState<DotType>('square')
  const [qrCorner, setQrCorner] = useState<CornerSquareType>('square')
  const [formato, setFormato] = useState<'png' | 'svg' | 'webp'>('png')
  const qrInstance = useRef<QRCodeStyling | null>(null)
  const [qrName, setQrName] = useState('mi-codigo-qr')

  const qrRef = useRef<HTMLDivElement>(null)


  const generarQr = async () => {
    if(direccion.trim() === ''){
      alert('Ingresa los datos para generar el QR')
      return
    }

    if(!qrRef.current) return

    let data_ = ''



    if(tipoQr === 'URL'){
      data_ = direccion
    }
    if(tipoQr === 'LOCATION'){
      data_ = direccion
    }
    if(tipoQr === 'WHATSAPP'){
      data_ = `https://api.whatsapp.com/send/?phone=57${direccion}&text&type=phone_number&app_absent=0`
    }
    if(tipoQr === 'PHONE'){
      data_ = `tel:${direccion}`
    }
    if(tipoQr === 'MAIL'){
      data_ = `mailto:${direccion}`
    }
    if(tipoQr === 'WIFI'){
      let dataArr = data_.split('/')
      let nombreWifi = dataArr[0]
      let contraseñaWifi = dataArr[1]
      data_ = `WIFI:T:WPA;S:${nombreWifi};P:${contraseñaWifi};;`
    }

    qrRef.current.innerHTML = ''

    const qr = new QRCodeStyling({
      width: 250,
      height: 280,
      type: 'canvas',

      data: data_,

      dotsOptions: {
        color: fg,
        type: qrStyle
      },

      backgroundOptions: {
        color: bg
      },

      cornersSquareOptions: {
        color: fg,
        type: qrCorner
      },

      cornersDotOptions: {
        color: fg,
        type: qrCorner
      },

      imageOptions: {
        margin: 5
      }

    })

    qrInstance.current = qr
    qr.append(qrRef.current)

    const marca = document.createElement('p')
    marca.textContent = 'Creado con Andres Castro QR-generator'
    marca.className = 'qr-marca'

    qrRef.current.appendChild(marca)

  }

const descargarQr = async () => {
  if (!qrInstance.current) {
    alert('Primero debes generar un código QR')
    return
  }

  try {
    const formatoDescarga = formato

    // Generar el QR como imagen
    const blob = await qrInstance.current.getRawData('png')

    if (!blob) return

    const imagen = new Image()
    const url = URL.createObjectURL(blob)

    imagen.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      if (!ctx) return

      canvas.width = imagen.width
      canvas.height = imagen.height + 35

      // Fondo
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // QR
      ctx.drawImage(imagen, 0, 0)

      // Marca de agua
      ctx.fillStyle = fg
      ctx.font = 'bold 10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(
        'Creado con Andres Castro QR-generator',
        canvas.width / 2,
        imagen.height + 23
      )

      // Descargar
      const enlace = document.createElement('a')
      enlace.download = `${qrName}.${formatoDescarga}`

      if (formatoDescarga === 'svg') {
        qrInstance.current?.download({
          name: qrName,
          extension: 'svg'
        })
      } else {
        enlace.href = canvas.toDataURL(`image/${formatoDescarga}`)
        enlace.click()
      }

      URL.revokeObjectURL(url)
    }

    imagen.src = url

  } catch (error) {
    console.error('Error al descargar:', error)
  }
}

  return (
    <>
      <h1>QR Generator</h1>

      <section className='izquierda'>
        {/* SELECCIONA EL TIPO DE QR A GENERAR */}
        <div className='buttons'>
          <h2>Selecciona el tipo de QR</h2>
          <button onClick={() => {
            setTipoQr('URL'), 
            setPlaceholder('https//:example.com'),
            setTypes('text'),
            setDireccion('')
          }}>Url <br /> 🌐︎ </button>
          <button onClick={() => {
            setTipoQr('MAIL'),
            setPlaceholder('correo@exmple.com'),
            setTypes('email'),
            setDireccion('')
            }}>Email <br /> ✉ </button>
          <button onClick={() => {
            setTipoQr('PHONE'),
            setPlaceholder('300 000 0000'),
            setTypes('tel'),
            setDireccion('')
            }}>Phone <br /> 🕻 </button>
          <button onClick={() => {
            setTipoQr('WIFI'),
            setPlaceholder('Nombre del wifi/Contraseña'),
            setTypes('text'),
            setDireccion('')
            }}>Wifi <br /> ⌔ </button>
          <button onClick={() => {
            setTipoQr('LOCATION'),
            setPlaceholder('https://maps.com'),
            setTypes('text'),
            setDireccion('')
            }}>Location <br /> ⚲ </button>
          <button onClick={() => {
            setTipoQr('WHATSAPP'),
            setPlaceholder('3000000000'),
            setTypes('text'),
            setDireccion('')
            }}>WhatsApp <br /> ✆ </button>

          <p>tipo seleccionado {tipoQr}</p>
        </div>

        {/* INGRESA LA DIRECCION A CONVERTIR */}
        <div className='data'>
          <h2>Ingresa los Datos</h2>
          {tipoQr === 'WIFI' && (
            <p style={{fontSize:'12px'}}>Ponga el nombre y la contraseña separados por un (/)</p>
          )}
          <input type={types}
                placeholder={placeholder} 
                value={direccion} 
                onChange={(e) => setDireccion(e.target.value)}/>
        </div>

        {/* Nombra el qr */}
        <label>Nombra tu QR
          <input type="text" 
          placeholder='mi-codigo-qr' 
          value={qrName} 
          onChange={(e) => setQrName(e.target.value)}/>
        </label>

        {/* ELIGE LOS ESTILOS DEL QR */}
        <div className='cuztomize'>

          <h2>Cuztomiza tu QR</h2>

          <label> Background color
            <input type="color" 
            name="bg" 
            id="bg" 
            value={bg}
            onChange={(e) => setBg(e.target.value) } />
            <input type="text" pattern="^#[0-9A-Fa-f]{6}$" onChange={(e) => setBg(e.target.value)} value={bg}/>
          </label>
          

          <label> Foreground color
            <input type="color" 
            name="fg" 
            id="fg" 
            value={fg}
            onChange={(e) => setFg(e.target.value) }/>
            <input type="text" pattern="^#[0-9A-Fa-f]{6}$" onChange={(e) => setFg(e.target.value)} value={fg}/>
          </label>

          <label>QR code Style
            <select name="qr-style" 
            id="qr-style"
            value={qrStyle}
            onChange={(e) => setQrStyle(e.target.value as DotType)}>
              <option value="square">Square</option>
              <option value="dots">Dots</option>
              <option value="rounded">Rounded</option>
              <option value="classy">Classy</option>
              <option value="classy-rounded">Classy Rounded</option>
            </select>
          </label>

          <label>QR corner Style
            <select name="qr-corner" 
            id="qr-corner"
            value={qrCorner} 
            onChange={(e) => setQrCorner(e.target.value as CornerSquareType)}>
              <option value="">Selecciona el esquinado</option>
              <option value="square">Square</option>
              <option value="dot">Dot</option>
              <option value="extra-rounded">Extra Rounded</option>
            </select>
          </label>
        </div>

        <div className='generate-btn'>
          <button onClick={generarQr}>Generar Código QR</button>
        </div>
      </section>
      <section className='derecha'>
        <h3>Tu código QR</h3>

        <div className='qr' ref={qrRef}>
            <p>Tu codigo QR aparecera aqui </p>
        </div>
        <p>Escánea con tu telefono antes de Descargar</p>
        <div className='type-dwl-qr'>
          <button onClick={() => setFormato('png')}>PNG</button>
          <button onClick={() => setFormato('svg')}>SVG</button>
          <button onClick={() => setFormato('webp')}>WEBP</button>
        </div>

        <div className='dwl-qr'>
          <button onClick={descargarQr}>Descargar</button>
        </div>
      </section>
    </>
  )
}

export default App
