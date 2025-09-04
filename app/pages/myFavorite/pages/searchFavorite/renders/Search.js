import React, { Component }  from 'react'
import {
    View, StyleSheet, Image, Platform, TouchableOpacity
} from 'react-native'
import TextInput from "../../../../../component/textinput"
import TextView from "../../../../../component/TextView"
import Display from "../../../../../core/Display"
import styles from "../../../../../core/styles"
import NavView from "../../../../../core/NavView"
import StatusBarAndroid from "../../../../../component/StatusBarAndroid"
import StatusBar from "../../../../../component/StatusBar"
import api from "../../../../../core/api"
import util from "../../../../../core/util"
import press from '../../../../../core/press'



export default class CSearchBar extends NavView{
    constructor(props) {
        super(props)
        this.state = {
            isShowClose: false,
        }
    }

    render() {
        return (
            <View style={{backgroundColor: 'white'}}>
                <StatusBar/>
                <StatusBarAndroid/>
                <View style={[styles.line, styles.middle, curStyle.container]}>
                    {this.getBackView()}
                    {this.textInput()}
                    {this.rightView()}
                </View>
            </View>
        )
    }
    // 1. left view
    leftView = () => {
        return (
            <View></View>
        )
    }
    // 2. text input
    textInput = () => {
        const { isShowClose } = this.state
        const { inputText } = this.props
        let closeImgView = isShowClose || inputText ?
            <TouchableOpacity onPress={this.clear}>
                <Image source={require('../../../images/clear.png')} style={[curStyle.iconBox]} />
            </TouchableOpacity>: this.RightScanView()
        return (
            <View style={[styles.line, styles.middle, curStyle.textCard]}>
                <Image source={require('../../../../../img/search.png')} style={[curStyle.iconImg]} />
                <TextInput
                    ref={(ref) => this.ref = ref}
                    onChangeText={(content) => this.onChangedContent(content)}
                    placeholder={'搜索'}
                    underlineColor="transparent"
                    returnKeyType='search'
                    autoFocus={true}
                    value={inputText}
                    onSubmitEditing={(event) => this.search(event.nativeEvent.text)}
                    style={{
                        fontSize: 14, color: '#999999', height: 40, paddingLeft: Display.w1(12), paddingRight: Display.w1(8), width: Display.w1(200)

                    }} />
                {
                    closeImgView
                }
            </View>

        )
    }
    RightScanView = () => {
        return (
            <View style={[styles.middle, styles.line]}>
                <TouchableOpacity
                    style={[styles.centerView]} activeOpacity={0.6}
                    onPress={press.onPress(() => {
                        this.openView('Scan', {inputType: 1})
                        //AnalyticsUtil.eventCount('im_scan')
                    })}>
                    <Image source={require('../../../../../img/scan.png')}
                        style={[{ width: Display.w1(18), height: Display.w1(18), tintColor: '#323232' }]} />
                </TouchableOpacity>
            </View>
        )
    }
    // 3. right view
    rightView = () => {
        return (
            <TouchableOpacity style={curStyle.searchButtonBox} onPress={this.search}>
                <TextView style={curStyle.searchFont}>
                    搜索
                </TextView>
            </TouchableOpacity>
        )
    }

    onChangedContent = (value) => {
        const { onChangedContent  } = this.props
        let newValue = value.trim()
        onChangedContent(newValue)
        this.setState({
            inputText: newValue
        })
        if (newValue &&  newValue.length > 0) {
            this.setState({
                isShowClose: true
            })
        } else {
            this.setState({
                isShowClose: false
            })
        }
    }
    search = () => {
        const { inputText } = this.state
        const { search  } = this.props
        if (!inputText) return
        if (inputText.length === 0) return
        search(inputText)
        this.ref.setBlur()
        this.saveLocateData(inputText)
    }
    saveLocateData = (value) => {
        let favoriteSearchRecords = api.d.favoriteSearchRecords

        let tempArray = favoriteSearchRecords
        if (!favoriteSearchRecords.includes(value)) {
            tempArray.push(value)
        }
        api.save('favoriteSearchRecords', tempArray)
    }
    clear = () => {
        const { clear  } = this.props
        clear()
    }
}
const curStyle = StyleSheet.create({
    textCard: {
        borderRadius: Display.w1(18),
        height: Display.w1(32),
        backgroundColor: '#F6F6F6',
        width: Display.w1(260), paddingHorizontal: Display.w1(12)
    },
    textInputFont: {
        fontSize: util.displayFontSizeLock(14), color: '#999999', height: 40, paddingLeft: Display.w1(12), paddingRight: Display.w1(8), width: Display.w1(215)
    },
    iconBox: {
        width: Display.w1(16), height: Display.w1(16)
    },
    iconImg: {
        width: 16, height: 16, tintColor: '#9a9a9a'
    },
    searchButtonBox: {
        height: Display.w1(32),
        width: Display.w1(60),
    },
    searchFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#000000',
        textAlign: 'center',
        lineHeight: Display.w1(32)
    }
})
