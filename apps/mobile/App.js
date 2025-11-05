import React from 'react';
import {Provider} from 'react-redux';
import store from './src/application_state/store.js';
import AppNavigator from './src/navigation/AppNavigator.js';

export default function App() {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
}
