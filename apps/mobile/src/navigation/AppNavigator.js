import {Button, Text, View} from 'react-native';
import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {setUserDetailsDirect} from '../application_state/application_slice.js';

const AppNavigator = () => {
  const dispatch = useDispatch();
  const userDetails = useSelector(s => s.application_state);
  useEffect(() => {
    console.log('User Details (from Redux):', userDetails);
  }, [userDetails]);
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
      }}>
      <Text style={{color: 'black'}}>Welcome to Unified</Text>
      <Button
        title="Update"
        onPress={() => dispatch(setUserDetailsDirect({username: 'Updated'}))}
      />
    </View>
  );
};
export default AppNavigator;
