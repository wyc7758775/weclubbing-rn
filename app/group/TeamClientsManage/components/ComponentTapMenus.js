
import React, { Component } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
// 1.components
import PropTypes from 'prop-types';
import Display from '../../../core/Display'



export default class CopartnerListByMore extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        array: ['关联合伙人', '关联商品'],
        index: 0
    }
    static props = {
        array: PropTypes.array,
        index: PropTypes.number,
        handleMenue: PropTypes.func
    }
    render() {
        return (
            <View style={[styles.container]}>
                {
                    this.props.array.map((item, index) => {
                        return this.RenderItemView(item, index)
                    })

                }
                
            </View>
        )
    }
    RenderItemView = (item, index) => {
        return (
            <TouchableOpacity onPress={() => this.props.handleMenue(index)}>
                <View style={styles.nameFontBox}>
                    <Text style={[styles.nameFont, this.props.index === index ? styles.activeFont : styles.defaultFont]}>
                        { item }
                    </Text>
                    {
                        this.props.index === index ?  <View style={styles.line}></View> : null
                    }
                                    
                </View>
                
            </TouchableOpacity>
                       
        )
        
    }
}
const mainColor = global_mainColor.mainColor
const defaultColor = '#37424D'
const styles = StyleSheet.create({
    container: {
        height: Display.w1(45),
        backgroundColor: 'white',
        justifyContent: 'space-around',
        flexDirection: 'row',
        borderBottomWidth:Display.w1(1),
        borderStyle: "solid",
        borderBottomColor: '#EEEEEE',
        
    },
    nameFontBox: {
        justifyContent: 'center',
        flexDirection: 'column',
        height: Display.w1(29),
        alignItems: 'center',
        marginTop: Display.w1(10)
    },
    nameFont: {
        fontSize: 16,
        height: Display.w1(25)
    },
    activeFont: {
        color: mainColor
    },
    defaultFont: {
        color: defaultColor
    },
    line: {
        width: Display.w1(20),
        height: Display.w1(4),
        backgroundColor: mainColor,
        // marginLeft: Display.w1(20),
        borderRadius: Display.w1(2)
    }
})