import axios from 'axios'

import baseurl from '../host';

const url=baseurl()
const api = axios.create({
  baseURL: `${url}/api/`,
});


export default api;
