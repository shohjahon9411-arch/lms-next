import express from 'express'
import { config } from 'dotenv'
import appRouter from './routers/index.js'
import fileUpload from 'express-fileupload'
import fs from 'fs'
import { join } from 'path'
config()

const app = express()
app.use(express.json())
app.use(fileUpload())
app.use(appRouter)

app.use((req, res) => {
    res.status(404).json({
        status: 404,
        message: "Route not found"
    })
})

app.use((err, req, res, next) => {
    if (err.status && err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({
            status: err.status,
            message: err.message
        })
    }

    const status = err.status || 500
    const logDir = join(process.cwd(), 'src', 'logs')
    fs.mkdirSync(logDir, { recursive: true })
    fs.appendFileSync(
        join(logDir, 'logger.txt'),
        `[${new Date().toLocaleString()}_${req.method}_${req.url}_${err.name}_${err.message}]\n`
    )
    return res.status(status).json({
        status,
        message: 'Internal server error!'
    })
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log('Server is running on ' + port))