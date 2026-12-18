import { estypes } from '@elastic/elasticsearch'

type IndicesPutIndexTemplateRequest = estypes.IndicesPutIndexTemplateRequest

export const logMappings: IndicesPutIndexTemplateRequest = {
  "name": "log-mappings",
  "template": {
    "mappings": {
      "properties": {
        "@timestamp": {
          "type": "date",
          "format": "date_optional_time||epoch_millis"
        },
        "message": {
          "type": "wildcard"
        }
      }
    }
  },
  "_meta": {
    "description": "Mappings for @timestamp and message fields",
  }
}