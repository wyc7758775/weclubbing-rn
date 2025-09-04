import React, {Component} from 'react'
import {TouchableOpacity, View} from "react-native"

export class Radio extends Component {
    constructor(props) {
        super(props)
        this.state = {
            data: this.propsData2StateData(this.props.data, this.props.initSelectIndex)
        }
    }

    propsData2StateData = (data, initSelectIndex) => {
        return data.map((value, index) => {
            return {
                data: value,
                selected: initSelectIndex === index
            }
        })
    }



    reset() {
        this.setState({
            data: this.propsData2StateData(this.props.data)
        })
    }

    select(index) {
        this.setState({
            data: this.propsData2StateData(this.props.data, index)
        })
    }

    componentWillReceiveProps(nextProps, nextContext): void {
        this.setState({
            data: this.propsData2StateData(nextProps.data, nextProps.initSelectIndex)
        })
    }

    render() {
        let {renderSelectedItem, renderUnSelectItem, onSelect, extractKey} = this.props
        let {data} = this.state
        return (
            <View>
                {
                    data.map((value, index) => {
                        if (value.selected) {
                            return <View key={extractKey && (value.data) || JSON.stringify(value.data)}>
                                renderSelectedItem(value.data)
                            </View>
                        } else {
                            return <TouchableOpacity key={extractKey && (value.data) || JSON.stringify(value.data)}
                                                     onPress={() => {
                                                         let nextData = data.map((value1, index1) => {
                                                             return {
                                                                 data: value1.data,
                                                                 selected: index1 === index
                                                             }
                                                         });
                                                         onSelect && (value.data, index)
                                                         setTimeout(() => {
                                                             this.setState({
                                                                 data: nextData
                                                             });
                                                         }, 0)
                                                     }}>
                                {renderUnSelectItem(value.data)}
                            </TouchableOpacity>
                        }
                    })
                }
            </View>
        )
    }
}
