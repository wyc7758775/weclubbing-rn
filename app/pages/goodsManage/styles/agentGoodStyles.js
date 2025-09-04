import React, { Component } from 'react';
import {
    StyleSheet, Dimensions
} from 'react-native'
const { height, width } = Dimensions.get('window')

import Display from "../../../core/Display"
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

export const pageStyles = StyleSheet.create({
    navButtonBox: {
        bottom: 0,
    },
    navButton:  {backgroundColor:global_mainColor.mainColor, borderRadius:Display.w1(44), marginBottom:Display.w1(12), width:Display.w1(343), height:Display.w1(44)}
})
