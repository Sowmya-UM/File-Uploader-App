import { Toaster } from 'react-hot-toast'
import { FileUploader } from './components/FileUploader'

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0b192f',
            color: '#f1f5ff',
            border: '1px solid #1f2b44',
          },
          success: {
            iconTheme: {
              primary: '#6ce4c1',
              secondary: '#0b192f',
            },
          },
          error: {
            iconTheme: {
              primary: '#ff8f70',
              secondary: '#0b192f',
            },
          },
        }}
      />

      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-10 text-slate-100 sm:px-10">
        <header className="text-center ml-[150px] flex max-w-3xl flex-col gap-4">
         <h1 className="text-4xl font-semibold text-white sm:text-5xl">File Uploader App</h1>
          <p className="text-base text-mist sm:text-lg">
            Each file uploads independently with live progress and toast notifications.
          </p>
        </header>

        <FileUploader />
      </div>
    </>
  )
}

export default App
