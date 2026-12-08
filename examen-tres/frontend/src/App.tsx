import { useEffect, useState } from 'react'
import { Spinner } from './components/atoms/Spinner'
import { Pagination } from './components/molecules/Pagination'
import { Carousel } from './components/organisms/Carousel'
import { Footer } from './components/organisms/Footer'
import { Header } from './components/organisms/Header'
import { ProductContainer } from './features/products/components/ProductContainer'
import { getProducts } from './features/products/services/products.service'
import type { ProductsResponse } from './features/products/types'
import { getOffers } from './features/offers/services/offers.service' //se agrego la funcion de getOffers para que pueda ser usada en el frontend
import type { Offer } from './features/offers/types' //se agrego la interfaz de Offer para que pueda ser usada en el frontend

const pageSize = 10

function App() {
  const [page, setPage] = useState(1)
  const [response, setResponse] = useState<ProductsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  //se agrego el estado de offers, areOffersLoading y offersHaveError para que pueda ser usada en el frontend
  const [offers, setOffers] = useState<Offer[]>([])
  const [areOffersLoading, setAreOffersLoading] = useState(true)
  const [offersHaveError, setOffersHaveError] = useState(false)

  useEffect(() => {
    let ignoreResult = false

    async function loadProducts() {
      try {
        const data = await getProducts(page, pageSize)

        if (!ignoreResult) {
          setResponse(data)
        }
      } catch {
        if (!ignoreResult) {
          setHasError(true)
        }
      } finally {
        if (!ignoreResult) {
          setIsLoading(false)
        }
      }
    }

    void loadProducts()
    return () => {
      ignoreResult = true
    }
  }, [page])

  //esta funcion se agrego para que pueda ser usada en el frontend y se conecta con el backend para que este pueda mostrar las ofertas y crear nuevas
  //la consulta se hace aparte para que un error no detenga el catalogo
  useEffect(() => {
    let ignoreResult = false

    async function loadOffers() {
      try {
        const data = await getOffers()

        if (!ignoreResult) {
          setOffers(data)
        }
      } catch {
        if (!ignoreResult) {
          setOffersHaveError(true)
        }
      } finally {
        if (!ignoreResult) {
          setAreOffersLoading(false)
        }
      }
    }

    void loadOffers()
    return () => {
      ignoreResult = true
    }
  }, [])

  function changePage(nextPage: number) {
    setIsLoading(true)
    setHasError(false)
    setPage(nextPage)
  }

  const totalPages = response ? Math.ceil(response.count / response.limit) : 0
  const slides = response?.data.flatMap(({ id, name, imageUrl }) => (
    imageUrl?.trim() ? [{ id, title: name, imageUrl }] : []
  )) ?? []

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Productos</h1>

        {isLoading && <Spinner label="Cargando productos…" />}
        {!isLoading && hasError && (
          <p role="alert" className="text-red-700">No se pudieron cargar los productos.</p>
        )}
        {!isLoading && !hasError && response && (
          response.data.length > 0
            ? (
              <>
                <Carousel slides={slides} onSelect={(id) => document.getElementById(`product-${id}`)?.focus()} />
                <ProductContainer products={response.data} />
              </>
            )
            : <p role="status">No hay productos para mostrar.</p>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={changePage}
        />

        {/* //esta seccion se agrego para que pueda ser usada en el frontend y se conecta
            //con el backend para que este pueda mostrar las ofertas y crear nuevas */}
        <section aria-labelledby="available-offers-title" className="mt-12">
          <h2 id="available-offers-title" className="mb-5 text-2xl font-bold tracking-tight">
            Cupones disponibles
          </h2>
          {areOffersLoading && <Spinner label="Cargando cupones…" />}
          {!areOffersLoading && offersHaveError && (
            <p role="alert" className="text-red-700">No se pudieron cargar los cupones.</p>
          )}
          {!areOffersLoading && !offersHaveError && offers.length === 0 && (
            <p role="status">No hay cupones disponibles</p>
          )}
          {!areOffersLoading && !offersHaveError && offers.length > 0 && (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer) => (
                <li key={offer.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                  <h3 className="font-semibold">{offer.name}</h3>
                  <p className="mt-2">Código: <span className="font-mono">{offer.code}</span></p>
                  <p>Descuento: {offer.discountPercentage}%</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default App
