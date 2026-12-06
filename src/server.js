import express from 'express'
import { config } from 'dotenv'
import appRouter from './routers/index.js'
import fileUpload from 'express-fileupload'
import fs from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'
config()

const app = express()
app.use(express.json())
app.use(fileUpload())
app.use(appRouter)
app.use('/uploads', express.static(join(process.cwd(), 'src', 'uploads')))

app.use((req, res) => {
    return res.status(404).json({
        status: 404,
        message: 'Route not found'
    })
})

app.use((error, req, res, next) => {
    const status = error.status || 500

    if (status < 500) {
        return res.status(error.status).json({
            status,
            message: error.message || 'Request failed'
        })
    }

    const logDirectory = join(process.cwd(), 'src', 'logs')
    fs.mkdirSync(logDirectory, { recursive: true })
    fs.appendFileSync(
        join(logDirectory, 'logger.txt'),
        `[${new Date().toLocaleString()}_${req.method}_${req.url}_${error.name}_${error.message}]\n`
    )
    return res.status(status).json({
        status,
        message: 'Internal server error!'
    })
})


const port = process.env.PORT || 3000
const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])

if (isDirectRun) {
    app.listen(port, () => console.log('Server is running on ' + port))
}

export default app