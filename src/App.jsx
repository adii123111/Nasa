
import './App.css'
import Main from './components/Main'
import Footer from './components/Footer'
import Sidebar from './components/Sidebar'
import { useEffect, useState } from 'react'

function App() {
  const [showModal, setModal] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const localKey = `NASA-APOD-${today}`

    // Check local storage first
    const cachedData = localStorage.getItem(localKey)

    if (cachedData) {
      setData(JSON.parse(cachedData))
      console.log('Fetched from cache')
      return
    }

    async function fetchApiData() {
      // New NASA APOD endpoint
      const url =
        'https://science.nasa.gov/wp-json/wp/v2/apod-basic'

      try {
        const res = await fetch(url)

        if (!res.ok) {
          throw new Error(`API Error: ${res.status}`)
        }

        const apiData = await res.json()

        // New API returns an array of APOD objects
        const picture = Array.isArray(apiData)
          ? apiData[0]
          : apiData

        if (!picture) {
          throw new Error('No astronomy picture data found')
        }

        // Convert new API response to the old project format
        const formattedData = {
          ...picture,
          url: picture.hdurl || picture.url,
          hdurl: picture.hdurl || picture.url,
          article_url: picture.permalink || picture.url,
          explanation: picture.explanation
            ? new DOMParser()
                .parseFromString(picture.explanation, 'text/html')
                .body.textContent
            : ''
        }

        localStorage.setItem(
          localKey,
          JSON.stringify(formattedData)
        )

        setData(formattedData)
        console.log('Fetched from new NASA API')

      } catch (err) {
        console.error('NASA API Error:', err.message)
        setError(err.message)
      }
    }

    fetchApiData()

  }, [])

  const handleToggleModal = () => {
    setModal(!showModal)
  }

  return (
    <>
      {data ? (
        <Main data={data} />
      ) : error ? (
        <div className="loadingState">
          <p>{error}</p>
        </div>
      ) : (
        <div className="loadingState">
          <i className="fa-solid fa-spinner"></i>
        </div>
      )}

      {showModal && data && (
        <Sidebar
          data={data}
          handleToggleModal={handleToggleModal}
        />
      )}

      {data && (
        <Footer
          data={data}
          handleToggleModal={handleToggleModal}
        />
      )}
    </>
  )
}

export default App
