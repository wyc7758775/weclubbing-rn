import React, { Fragment }  from 'react'
import {
    View
} from 'react-native'
import comStyles from "../../../core/styles"
import Title from './Title'
import Tab from './Tab'
import List from './List'


const Container = (props) => {
    const {
        router, switchTab, currentTab
    } = props
    return (
        <View style={[comStyles.container, {backgroundColor: 'rgb(253, 253, 253)'}]}>
            <Title router={router}/>
            <Tab switchTab={switchTab}/>
            <List currentTab={currentTab}/>
        </View>
    )
}

export default Container
