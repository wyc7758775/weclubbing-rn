import React, { Component } from 'react'
import { RefreshControl } from 'react-native'
import PropTypes from 'prop-types'
import ScrollView from "../../component/scrollview"


export default class CScrollFrame extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        isRefreshing: true
    }

    props: {
        childView: PropTypes.any,
        isRefreshing: PropTypes.bool,
        onScroll: (void) => fun,
        onRefresh: (void) => fun,
        refScrollView: (void) => fun
    }

    render() {
        const { childView, onScroll, isRefreshing, refScrollView, onRefresh  } = this.props
        return (
            <ScrollView onScroll={onScroll}
                        // showsVerticalScrollIndicator={false}
                        alwaysBounceVertical={true}
                        scrollIndicatorInsets={{ right: 1 }}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={onRefresh.bind(this)}
                            />
                        }
                        ref={refScrollView}>
                { childView() }
            </ScrollView>
        )
    }
}
