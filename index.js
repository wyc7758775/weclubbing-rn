/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
'use strict';
import React, { Component } from 'react';

import { AppRegistry } from 'react-native';

import App from './app/App';
//import * as Sentry from '@sentry/react-native';

import {name as appName} from './app.json';
import Orientation
    from "react-native-orientation";

// if (!__DEV__) {
	//Sentry.init({
	//  dsn: 'http://4e5e9d48982a482b9c3d172f2e076111@39.101.136.200:9000/4',
	//});
    //User user = null;
// }

class AppV extends Component <{}> {

    constructor(props) {
        super(props);
        Orientation.lockToPortrait();
    }

    render() {
        return (
            <App/>
        );
    }
}


console.ignoredYellowBox = ['Warning: BackAndroid is deprecated. Please use BackHandler instead.','source.uri should not be an empty string','Invalid props.style key'];

console.disableYellowBox = true

AppRegistry.registerComponent(appName, () => AppV);
