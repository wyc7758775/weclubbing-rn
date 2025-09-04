import React, { Component } from 'react'
import {
    View, ScrollView, StyleSheet, RefreshControl, StatusBar, Dimensions, Platform, Image
} from 'react-native'
import PropTypes from 'prop-types'
import { connect } from "react-redux"
import util from '../../core/util'
import Display from "../../core/Display"
import StatusBarAndroid from "../../component/StatusBarAndroid"
import StatusBarIOS from "../../component/StatusBar"

import UserInfo from './container/UserInfo'
import Order from './container/Order'
import Income from './container/Income'
import Assist from './container/Assist'
import Permission from './container/Permission'

import MineStore from './container/MineStore'
import MineSpread from './container/MineSpread'

import DropDown from './container/DropDown/DropDown'
import CustomerData from './container/CustomerData'
import StaffManage from './container/StaffManage'
import Help from './container/Help'
import ResourceMarket from './container/ResourceMarket'
import SoluteWay from './container/SoluteWay'
import DropWindow from './container/DropDown/DropWindow'
import JoinBusiness from './container/JoinBusiness'
import styles from '../../core/styles'
import constant from '../../core/constant'
import BranchManager from './container/BranchManager'
import HeadTitle from './container/HeadTitle/HeadTitle'

class Container extends Component {
    static defaultProps = {
        isRefreshing: true
    }
    static props = {
        isRefreshing: PropTypes.bool,
        onRefresh: PropTypes.func
    }
    constructor(props) {
        super(props)
        this.changeStatusBar('light')
        if (props.getRef) {
            props.getRef(this)
        }
        this.state = {
            headerOpatice: 0
        }
    }

    changeStatusBar = (type = 'light') => {
        if (Platform.OS !== 'android') return
        global.global_StatusBarColor = type
        type === 'light'? 
        StatusBar.setBarStyle("light-content"):
        StatusBar.setBarStyle("dark-content")
    }  

    goIndex = () => {
        const StatusBarHeight = Platform.OS === 'android'? StatusBar.currentHeight: util.iphoneStatusBarHeight()
        this.scrollListList.scrollTo({ x: 0, y: parseInt(this.layoutDetailiY - StatusBarHeight - Display.w1(49)), animated: true })
    }

    TescxtView = () => {
        return (
            <View style={{ width: '100%', height: constant.WINDOW.height }}></View>
        )
    }

    topBackgroundView = () => {
        const comStyles = [
            styles.absolute,
            {width: '100%'}
        ]

        if (this.props.SwitchModeReducer === constant.BUSINESS) {
            return (
                <Image style={[{ height: Display.w1(190) }, ...comStyles]} source={require('./images/topbg.png')} resizeMode={'cover'}></Image>
            )
        } else {
            return (
                <Image style={[{ height: Display.w1(280) }, ...comStyles]} source={require('./images/topbg.png')} resizeMode={'cover'}></Image>
            )
        }
    }
    lineView = () => {
        return (
            <View style={curStyle.line}></View>
        )
    }

    _onScroll = (event) => {
        const yy = event.nativeEvent.contentOffset.y

        if (this.props.SwitchModeReducer !== constant.BUSINESS) return
        if (yy < 160) {
            let r = 46 + (yy * 1.3)
            let g = 109 + (yy * 0.9)
            let b = 255

            let bgColors = `rgb(${r}, ${g}, ${b})`
            this.changeStatusBar('light')
            this.setState({
                headerOpatice: yy * 0.00625,
                bgColor: bgColors
            })

        } else if (yy > 160) {
            this.changeStatusBar('dark')
            this.setState({
                headerOpatice: 1,
                bgColor: '#ffffffff'
            })
        }
    }

    businessView = () => {
        return (
            <View style={{ flex: 1, backgroundColor: global_mainColor.backgroundColor }}>
                {this.topBackgroundView()}
                <StatusBarAndroid isWhite={false} />
                <StatusBarIOS />

                <UserInfo data={this.props} />
                <MineStore data={this.props} />
                <Income data={this.props} />
                <Order data={this.props} />
                <MineSpread data={this.props} />

                <BranchManager data={this.props} />

                <View style={[styles.centerView, {marginTop: Display.w1(12)}]} onLayout={event => { this.layoutDetailiY = event.nativeEvent.layout.y }}>
                    <View style={[curStyle.DropBox]} >
                        <DropDown data={this.props} />
                        <Permission data={this.props} />
                        <CustomerData data={this.props} />
                    </View>
                </View>


                <StaffManage data={this.props} />

                <View style={curStyle.helpBox}>
                    <Help data={this.props} />
                    <ResourceMarket data={this.props} />
                    <SoluteWay data={this.props} />
                </View>
                <JoinBusiness data={this.props} />
            </View>
        )
    }

    customerMineView = () => {
        return (
            <View style={{ flex: 1, backgroundColor: global_mainColor.backgroundColor }}>
                {this.topBackgroundView()}
                 <StatusBarAndroid isWhite={false} />
                <StatusBarIOS />

                <UserInfo data={this.props} />
                <Order data={this.props} />
                <Income data={this.props} />
                <MineSpread data={this.props} />
                <Assist data={this.props} />
                <JoinBusiness data={this.props} />

            </View>
        )
    }

    render() {
        return (
            <React.Fragment>
                <ScrollView
                    onScroll={this._onScroll}
                    ref={ref => this.scrollListList = ref}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.props.isRefreshing}
                            onRefresh={this.props.onRefresh.bind(this)}
                        />
                    }>
                    {this.props.SwitchModeReducer === constant.BUSINESS ? this.businessView() : this.customerMineView()}
                    {this.lineView()}
                </ScrollView>
                <DropWindow data={this.props} DropWinowHeight={Dimensions.get('window').height} />
                <HeadTitle data={this.props} bgColor={this.state.bgColor} headerOpatice={this.state.headerOpatice} />
            </React.Fragment>

        )
    }
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer } = state
    return {
        SwitchModeReducer,
    }
}
export default connect(mapStateToProps, null, null, { forwardRef: true })(Container)

const curStyle = StyleSheet.create({
    line: {
        height: Display.w1(96),
        width: '100%',
        backgroundColor: 'rgb(248, 248, 248)'
    },
    helpBox: {
        borderRadius: Display.w1(12),
        backgroundColor: 'white',
        marginLeft: Display.w1(16),
        marginRight: Display.w1(16),
        marginTop: Display.w1(16)
    },
    DropBox: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        // marginTop: Display.w1(12),
    }
})
