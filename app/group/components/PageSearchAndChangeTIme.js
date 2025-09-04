import React, { Component } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import TeamTimeSelect from "../TeamTimeSelect"
import SearchBar from '../components/ComponentSearchBar'
import Display from '../../core/Display'
import PropTypes from 'prop-types';
import util from "../../core/util";



export default class PageSearchAndChangeTIme extends Component {
    constructor(props) {
        super(props)
        this.state = {
            startTime: '',
            endTime: ''
        }
    }
    static defaultProps = {
        placeholderString: '输入关键字'
    }
    props: {
        placeholderString: PropTypes.string,
        search: PropTypes.func,
        changeTime: PropTypes.func
    }
    render() {
        return (
            <View style={[styles.bgWhie, styles.flexColumnCenter,]}>
                {this.RenderView()}
            </View>
        )
    }
    RenderView = () => {
        return (
            <View>
                { this.SearchView() }
                { this.optionview() }
            </View>
        )
    }
    SearchView = () => {
        return (
            <View style={[styles.flexColumnCenter, styles.searchBox]}>
                <View style={[styles.mainWidth]}>
                    <SearchBar  onChangedContent={this.onChangedContent}  placeholderString={this.props.placeholderString} search={this.search} autoFocus={false}></SearchBar>
                </View>
            </View>
        )
    }
    optionview = () => {
        return (
            <View style={[styles.flewRow, styles.flexSpaceBetween, styles.optionBox]}>
                <Text style={[styles.subFont]}>
                    最近7天记录
                </Text>
                <View>
                    <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                </View>
            </View>
        )
    }
    // data active
    search = (e) => {
        this.props.search(e)
    }
    onChangedContent = (e) => {
        this.props.onChangedContent(e)
    }
    changeTime = (startTime, endTime) => { 
        this.props.changeTime({startTime: startTime, endTime: endTime})
    }
}

const wWidth = Display.w1(343)
const subFontSize = 11
const subFontColor = '#323232'
const mainBackgrooundColor= 'white'

const styles = StyleSheet.create({
    bgWhie: {
        backgroundColor: mainBackgrooundColor
    },
    flexColumnCenter: {
        alignContent: 'center',
        justifyContent: 'center'
    },
    searchBox: {
        flexDirection: 'row',
        paddingTop: Display.w1(12),
        paddingBottom: Display.w1(12)
    },
    mainWidth: {
        width: wWidth
    },
    flewRow: {
        flexDirection: 'row',
        alignContent: 'center'
    },
    flexSpaceBetween: {
        justifyContent: 'space-between'
    },
    optionBox: {
        paddingBottom: Display.w1(9),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16)
    },subFont: {
        fontSize: util.displayFontSizeLock(subFontSize),
        color: subFontColor
    },
})