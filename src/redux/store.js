import userSlice from "./userSlice"
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import productSlice from "./productSlice"
import {
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from 'redux-persist'


const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) => {
    window.localStorage.setItem(key, value)
    return Promise.resolve(value)
  },
  removeItem: (key) => {
    window.localStorage.removeItem(key)
    return Promise.resolve()
  },
}


const persistConfig = {
    key: 'BeautyCorner',
    version: 1,
    storage
}

const rootReducer = combineReducers({
    user: userSlice,
    product: productSlice
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
})



export default store
