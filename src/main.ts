import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')
import router from './router'

import 'bootstrap-icons/font/bootstrap-icons.css'
import './styles/main.css'

createApp(App)
  .use(router)
  .mount('#app')
