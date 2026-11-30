import Lake
open Lake DSL

package cassandraFormal where
  version := v!"0.1.0"

@[default_target]
lean_lib Cassandra
