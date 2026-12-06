import { createStore, combineReducers, applyMiddleware, compose } from "redux";
import thunk from "redux-thunk";
import sessionReducer from "./session";
import spotReducer from "./spot";
import bookingReducer from "./booking";
import spotImageReducer from "./spotImage";
import reviewReducer from "./review";

const rootReducer = combineReducers({
  // add reducer functions here
  session: sessionReducer,
  spot: spotReducer,
  booking: bookingReducer,
  spotImage: spotImageReducer,
  review: reviewReducer,
});

let enhancer;

if (import.meta.env.PROD) {
  enhancer = applyMiddleware(thunk);
} else {
  // Dev only: loaded lazily so redux-logger stays out of the production bundle.
  const { default: logger } = await import("redux-logger");
  const composeEnhancers =
    window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
  enhancer = composeEnhancers(applyMiddleware(thunk, logger));
}

const configureStore = (preloadedState) => {
  return createStore(rootReducer, preloadedState, enhancer);
};

export default configureStore;
