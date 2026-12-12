import React, {useEffect} from 'react';
import {View, Image, StatusBar} from 'react-native';
import {ScaledSheet, scale, verticalScale} from 'react-native-size-matters';
import {useNavigation} from '@react-navigation/native';
import {RootStackParamList} from '../../navigation/types';
import {useAuth} from '../../context/AuthContext';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

const SplashScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {isLoading} = useAuth();

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      navigation.replace('MainTabs', {screen: 'HomeTab'});
    }, 1500);

    return () => clearTimeout(timer);
  }, [isLoading, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <Image
        source={require('../../assets/images/Taaza_khabar.png')}
        style={{
          width: scale(160),
          height: verticalScale(150),
          resizeMode: 'contain',
        }}
      />
    </View>
  );
};

const styles = ScaledSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
});

export default SplashScreen;
