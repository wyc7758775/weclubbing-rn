import React from 'react'
import { View } from 'react-native'
import ScrollableTabView from 'react-native-scrollable-tab-view'

import styles from '../../../../core/styles'
import NavView from '../../../../core/NavView'
import MerchantClerkBrowsingHistory from '../../../../card/MerchantClerkBrowsingHistory'
import TitleBar from "../../../../component/TitleBar"
import api from '../../../../core/api'


export default class BrewHository extends NavView {

    constructor(props) {
        super(props)
    }

    ContentView = () => {
        return (
            <ScrollableTabView
                locked={false}
                initialPage={0}
                tabBarPosition={'top'}
                tabBarBackgroundColor='#FFFFFF'
                tabBarActiveTextColor='#2E6DFF'
                tabBarInactiveTextColor='#858C96'
                tabBarUnderlineStyle={{ backgroundColor: '#2E6DFF' }}
            >
                <View tabLabel={'浏览'} style={[styles.container]} >
                    <MerchantClerkBrowsingHistory type={'浏览'} />
                </View>
                <View tabLabel={'访客'} style={[styles.container]}>
                    <MerchantClerkBrowsingHistory type={'访客'} />
                </View>
            </ScrollableTabView>
        )
    }

    render() {
        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView()} titleView={'浏览记录'} />
                {
                    (api.d.user && api.d.user.merchantCode) ? this.ContentView() :
                        <MerchantClerkBrowsingHistory type={'浏览'} />
                }
            </React.Fragment>
        )
    }
}


