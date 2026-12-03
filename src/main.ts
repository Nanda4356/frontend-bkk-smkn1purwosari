import 'bootstrap-icons/font/bootstrap-icons.css'
import './styles/main.css'
import router from './router'
import App from './App.vue' 
import { createApp } from 'vue'

createApp(App)
  .use(router)
  .mount('#app')