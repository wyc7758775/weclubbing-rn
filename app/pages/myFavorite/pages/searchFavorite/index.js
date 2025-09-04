import React  from 'react'
import {
    View
} from 'react-native'

import Search from "./renders/Search"
import History from "./renders/History"
import List from '../../renders/List'
import NavView from "../../../../core/NavView"
import comStyles from "../../../../core/styles"


export default class SearchFavorite extends NavView{
    constructor(props) {
        super(props)
        this.state = {
            inputText: '',
            isShowHistory: true,
        }
    }

    render() {
        const { isShowHistory } = this.state
        return (
            <View style={[comStyles.container]}>
                <Search inputText={this.state.inputText} clear={this.clear} onChangedContent={this.onChangedContent} search={this.search}/>
                {
                    isShowHistory? <History getHistoryValue={this.getHistoryValue}/>: <List ref={(ref) => this.List = ref} isNoInit={true}/>
                }
            </View>
        )
    }

    onChangedContent = (value) => {
        if (value.length === 0) {
            this.setState({
                isShowHistory: true
            })
        }
        this.setState({
            inputText: value
        })
    }
    search = () => {
        if (this.state.inputText.length === 0) return
        console.log(this.state.inputText)
        this.setState({
            isShowHistory: false,
        }, () => {
            this.List.getListByWork(this.state.inputText)
        })
    }
    clear = () => {
        this.setState({
            inputText: '',
            isShowHistory: true
        })
    }
    getHistoryValue = (value) => {
        this.setState({
            inputText: value
        }, () => {
            this.search()
        })
    }
}
