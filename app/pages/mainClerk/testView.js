import React from 'react'
import { StyleSheet, View, Text } from 'react-native'
import ScrollableTabView, { DefaultTabBar } from '../../component/scrollable-head-tab'
import { ScrollView, FlatList } from '../../component/scrollable-head-tab/TabView'
import StatusBarAndroid from '../../component/StatusBarAndroid';

import comStyles from "../../core/styles";

export default class TabsHeadView extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            headerHeight: 0
        }
    }

    _onLayout = (e) => {
        this.setState({
            headerHeight: e.nativeEvent.layout.height
        })
    }
    
    _renderScrollHeader = () => {
        const data = new Array(5).fill({})

        return (
            <View onLayout={this._onLayout}>
                 <View style={{ backgroundColor: 'pink' }}>
                    {data.map((o, i) => (
                        <View style={{ marginVertical: 2, padding: 10, borderWidth: 1 }}>
                            <Text>{'header => ' + i}</Text>
                        </View>
                    ))}
                </View>
            </View>
        )
    }

    render() {
        return (
            <View style={{flex: 1}}>
                <StatusBarAndroid />
                {this.renderScrollableTabView()}
            </View>
        )
    }
    renderScrollableTabView() {
        const { headerHeight } = this.state

        return (
            <ScrollableTabView headerHeight={headerHeight} renderScrollHeader={this._renderScrollHeader}>
                <TabView1 tabLabel="tab1" />
                <TabView2 tabLabel="tab2" />
                <TabView3 tabLabel="tab3" />
            </ScrollableTabView>
        )
    }
}


function TabView1(props) {
    const data = new Array(40).fill({});
    const renderItem = ({ item, index }) => {
        return (
            <View style={{ marginVertical: 2, padding: 10, borderWidth: 1 }}>
                <Text>{'tab1 => ' + index}</Text>
            </View>
        );
    };
    return <FlatList {...props} data={data} renderItem={renderItem} {...props} />;
}

function TabView2(props) {
    const data = new Array(9).fill({});
    const renderItem = ({ item, index }) => {
        return (
            <View style={{ marginVertical: 2, padding: 10, borderWidth: 1 }}>
                <Text>{'tab2 => ' + index}</Text>
            </View>
        );
    };
    return <FlatList data={data} renderItem={renderItem} {...props} />;
}

function TabView3(props) {
    const data = new Array(20).fill({});
    return (
        <ScrollView {...props}>
            {data.map((o, i) => (
                <View style={{ marginVertical: 2, padding: 10, borderWidth: 1 }}>
                    <Text>{'tab3 => ' + i}</Text>
                </View>
            ))}
        </ScrollView>
    );
}