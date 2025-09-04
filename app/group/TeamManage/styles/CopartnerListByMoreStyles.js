import React, { Component } from 'react';
import {
    StyleSheet
} from 'react-native'
import Display from '../../../core/Display'

const wWidth = Display.w1(343)


export const headerStyles = StyleSheet.create({
    containers: {
        flex: 1
    },
    bgColor: {
        backgroundColor: 'white'
    },
    littleFontColor: {
        color: '#808080'
    },
    mainWidth: {
        width: wWidth
    },
    flexRowCenter: {
        justifyContent: 'center',
        flexDirection: 'row'
    },
    flexRow: {
        flexDirection: 'row'
    },
    flexRowSpace: {
        justifyContent: 'space-between'
    },
    conditionBox: {
        marginTop: Display.w1(22),
        marginBottom: Display.w1(7),
        width: wWidth
    },
    volumeSelectBox: {
        width: Display.w1(140)
    },
})

export const copartnerListStyles = StyleSheet.create({
    itemContianer: {
        marginBottom: Display.w1(8),
        borderRadius: Display.w1(8)
    }
})