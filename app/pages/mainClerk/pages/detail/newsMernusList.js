
import React from 'react'
import {TouchableOpacity, FlatList, StyleSheet, DeviceEventEmitter} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import NavView from "../../../../core/NavView";
import {getNewMenusList} from "../../../../card/detail/apis";

export default class NewsMenusList extends NavView{
  static props = {
    merchantCode: PropTypes.string,
  }

  constructor(props) {
    super(props)
    this.state = {
      categoryCode: null,
      newMenus: [],
      currentIndex: 0
    }
    this.getLocalStore()
    this.apiGetNewMenusList()
  }
  
  componentDidMount() {
    this.listen = DeviceEventEmitter.addListener('切换名片企业', () => {
      // this.getLocalStore()
      this.setState({
        newMenus: []
      }, this.apiGetNewMenusList)
    })
  }

  componentWillUnmount(){
    this.listen && this.listen.remove()
  }

  getLocalStore = async () => {
    const _result = await IndexedDB.get({key: '名片动态菜单'})
    this.setState({
      newMenus: _result
    })
  }

  selectMenusTpe = (e, index) => {
    this.setState({
      currentNewsType: e.type,
      currentIndex: index,
    }, () => {
      this.props.loadNews && this.props.loadNews(e.type)
    })
  }

  apiGetNewMenusList = async () => {
    const { merchantCode } = this.props
    const data = await getNewMenusList({merchantCode: merchantCode, hidden: 1})
    let tempList = [{
      type: null, typeName:'全部'
    }]
    let currentNewsMenus = [...tempList, ...data]
    IndexedDB.set('名片动态菜单', currentNewsMenus)
    this.setState({
      newMenus: currentNewsMenus
    })
  }
  _keyExtractor = (item, index) => {
    return "index" + item.id + index
  }

  newsMenusView = () => {
    const { newMenus } = this.state

    return (
      <FlatList
        data={newMenus}
        style={{backgroundColor: '#f8f8f8'}}
        renderItem={this.newMenusView}
        keyExtractor={this._keyExtractor}
        scrollIndicatorInsets={{ right: 1 }}
        showsHorizontalScrollIndicator={false}
        horizontal={true}
      />
    )
  }

  newMenusView = ({item, index}) => {
    const { currentIndex } = this.state

    return (
      <TouchableOpacity
        onPress={() => this.selectMenusTpe(item, index)} key={index}
        style={[
          styles.centerView, curStyles.menusTouBox ,
          {backgroundColor: currentIndex === index? global_mainColor.mainColor: '#fff', marginLeft: index === 0? Display.w1(16): 0}]}>
        <TextView style={{fontSize: 11, color: currentIndex === index? '#fff': '#202020'}}>
          {item.typeName}
        </TextView>
      </TouchableOpacity>
    )
  }

  render() {
    return this.newsMenusView()
  }
}

const curStyles = StyleSheet.create({
  menusTouBox: {
    height:Display.w1(32), minWidth: Display.w1(68), paddingHorizontal: Display.w1(23),
    borderRadius:Display.w1(16),
    marginRight:Display.w1(12),
    marginTop: Display.w1(10), marginBottom: Display.w1(10)
  }
})
