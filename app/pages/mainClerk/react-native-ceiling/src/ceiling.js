import React from 'react'
import {SectionList, TouchableOpacity, View} from 'react-native'
import {DisplayMultiView} from "./display-multi-view"
import TextView from "../../../../component/TextView"
import styles from '../../../../core/styles'

export class Ceiling extends React.Component {
    state = {
        tabIndex: 0
    }

    constructor(props) {
        super(props)
    }

    render() {
        let {views, ListHeaderComponent} = this.props

        return (
            <SectionList
                ListHeaderComponent={ListHeaderComponent}
                stickySectionHeadersEnabled={true}
                renderSectionHeader={this.menus}
                renderItem={({item, index}) => {
                    return <DisplayMultiView showIndex={this.state.tabIndex} views={views}/>
                }}
                sections={[{data: [""]}]}
                keyExtractor={item => "fixedKey"}
            />
        )
    }

    menus = () => {
        return (
            <View style={[styles.line, styles.middle, { marginTop: 60, backgroundColor: 'pink'}]}>
                <TouchableOpacity onPress={() => {
                    this.setState({
                        tabIndex: 0
                    })
                }}>
                    <TextView>
                        列表一
                    </TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                    this.setState({
                        tabIndex: 1
                    })
                }}>
                    <TextView>
                        列表二
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }

}