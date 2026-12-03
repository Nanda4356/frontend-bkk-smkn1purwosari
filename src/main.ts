import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import 'bootstrap-icons/font/bootstrap-icons.css'
import './style.css'
import './styles/main.css'

createApp(App)
  .use(router)
  .mount('#app')